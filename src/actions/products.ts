"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/guard";
import { slugify } from "@/lib/format";
import { productSchema } from "@/lib/validations";

type ActionResult = { ok: boolean; error?: string };

const PRODUCT_PATHS = ["/katalog", "/", "/admin/produk"];

/** FormData → payload tervalidasi. Satu tempat supaya create/update tak drift. */
function parseProductForm(formData: FormData) {
  const raw = formData.get("variants") as string | null;
  let variantsRaw: unknown = [];
  if (raw) {
    try {
      variantsRaw = JSON.parse(raw);
    } catch {
      return { error: "Data varian tidak valid" };
    }
  }
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    category_id: formData.get("category_id") || null,
    image_url: formData.get("image_url"),
    variants: variantsRaw,
    is_active: formData.get("is_active") === "on" || formData.get("is_active") === "true",
    is_featured: formData.get("is_featured") === "on" || formData.get("is_featured") === "true",
  });
  return parsed.success ? parsed.data : { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
}

function revalidateProducts() {
  for (const p of PRODUCT_PATHS) revalidatePath(p);
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const parsed = parseProductForm(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error };

  const { name, ...rest } = parsed;
  const base = slugify(name);
  // Uniqueness enforced by products_slug_key; coba insert langsung, lalu retry
  // dengan suffix kalau kena 23505. Tanpa pre-check → tak ada race.
  for (let attempt = 0; ; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${crypto.randomUUID().slice(0, 4)}`;
    const { error } = await supabase.from("products").insert({ name, slug, ...rest });
    if (!error) break;
    if (error.code === "23505" && attempt < 2) continue;
    return {
      ok: false,
      error: error.code === "23505" ? "Nama produk sudah dipakai" : error.message,
    };
  }

  revalidateProducts();
  return { ok: true };
}

/** Ambil path object Storage dari URL publik bucket `product-images`, atau null. */
function storagePathFromUrl(url: string | null | undefined): string | null {
  if (!url?.includes("/product-images/")) return null;
  return url.split("/product-images/")[1]?.split("?")[0] ?? null;
}

export async function updateProduct(id: string, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const parsed = parseProductForm(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error };

  const { name, ...rest } = parsed;

  // Ambil foto lama dulu supaya swap foto tidak meninggalkan object yatim di Storage.
  const { data: existing } = await supabase.from("products").select("image_url").eq("id", id).maybeSingle();
  const oldPath = existing?.image_url === rest.image_url ? null : storagePathFromUrl(existing?.image_url);

  const { error } = await supabase.from("products").update({ name, ...rest }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  // Hapus foto lama hanya setelah baris DB tersimpan — gagal hapus tidak boleh
  // menggagalkan update (object yatim lebih baik daripada produk tanpa referensi).
  if (oldPath) {
    const { error: rmErr } = await supabase.storage.from("product-images").remove([oldPath]);
    if (rmErr) console.error("Gagal hapus foto lama:", oldPath, rmErr.message);
  }

  revalidateProducts();
  return { ok: true };
}

/**
 * Hapus produk. Kalau produk sudah punya item pesanan, lakukan soft-delete
 * (set is_active=false) supaya riwayat pesanan tidak rusak.
 */
export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: used } = await supabase
    .from("order_items")
    .select("id")
    .eq("product_id", id)
    .limit(1)
    .maybeSingle();

  if (used) {
    const { error } = await supabase.from("products").update({ is_active: false }).eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidateProducts();
    return { ok: true };
  }

  // Ambil path foto dulu — setelah baris dihapus URL-nya hilang.
  const { data: prod } = await supabase
    .from("products")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();
  const oldPath = storagePathFromUrl(prod?.image_url);

  // Hapus baris DB dulu; foto dilepas setelahnya sebagai best-effort.
  // Object yatim lebih baik daripada baris yang menunjuk URL mati.
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  if (oldPath) {
    const { error: rmErr } = await supabase.storage.from("product-images").remove([oldPath]);
    if (rmErr) console.error("Gagal hapus foto produk:", oldPath, rmErr.message);
  }

  revalidateProducts();
  return { ok: true };
}

/**
 * Unggah foto produk ke Supabase Storage bucket `product-images`.
 * Return public URL. Dipanggil dari form admin.
 */
export async function uploadProductImage(formData: FormData): Promise<{ ok: boolean; url?: string; error?: string }> {
  const { supabase } = await requireAdmin();
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { ok: false, error: "Pilih file foto dulu" };
  if (file.size > 5 * 1024 * 1024) return { ok: false, error: "Maksimal 5 MB" };
  if (!file.type.startsWith("image/")) return { ok: false, error: "File harus gambar" };

  const ext = file.name.split(".").pop() ?? "jpg";
  // ponytail: object diunggah sebelum form tersimpan, jadi form yang ditinggalkan
  // menyisakan object yatim. Tidak ada cron/trigger pembersih di repo ini.
  // Naikkan ke two-phase commit (unggah saat submit, uploadProductImage terima
  // File) atau cron Supabase yang menyapu products.products/* yang tak dirujuk.
  const path = `products/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) return { ok: false, error: error.message };

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
