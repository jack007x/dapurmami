"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/format";
import { productSchema } from "@/lib/validations";

type ActionResult = { ok: boolean; error?: string };

/** Pastikan pemanggil adalah admin. Kalau bukan → redirect ke login. */
async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/login");
  return supabase;
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const variantsRaw = formData.get("variants") as string | null;
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    category_id: formData.get("category_id") || null,
    image_url: formData.get("image_url"),
    variants: variantsRaw ? JSON.parse(variantsRaw) : [],
    is_active: formData.get("is_active") === "on" || formData.get("is_active") === "true",
    is_featured: formData.get("is_featured") === "on" || formData.get("is_featured") === "true",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const { name, ...rest } = parsed.data;
  let slug = slugify(name);
  const { data: dup } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
  if (dup) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  const { error } = await supabase.from("products").insert({ name, slug, ...rest });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/katalog");
  revalidatePath("/");
  revalidatePath("/admin/produk");
  return { ok: true };
}

export async function updateProduct(id: string, formData: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const variantsRaw = formData.get("variants") as string | null;
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    category_id: formData.get("category_id") || null,
    image_url: formData.get("image_url"),
    variants: variantsRaw ? JSON.parse(variantsRaw) : [],
    is_active: formData.get("is_active") === "on" || formData.get("is_active") === "true",
    is_featured: formData.get("is_featured") === "on" || formData.get("is_featured") === "true",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const { name, ...rest } = parsed.data;
  const { error } = await supabase.from("products").update({ name, ...rest }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/katalog");
  revalidatePath("/");
  revalidatePath("/admin/produk");
  return { ok: true };
}

/**
 * Hapus produk. Kalau produk sudah punya item pesanan, lakukan soft-delete
 * (set is_active=false) supaya riwayat pesanan tidak rusak.
 */
export async function deleteProduct(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const { data: used } = await supabase
    .from("order_items")
    .select("id")
    .eq("product_id", id)
    .limit(1)
    .maybeSingle();

  if (used) {
    const { error } = await supabase.from("products").update({ is_active: false }).eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/katalog");
    revalidatePath("/admin/produk");
    return { ok: true };
  }

  // Hapus foto dari storage bila ada
  const { data: prod } = await supabase
    .from("products")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();
  if (prod?.image_url?.includes("/product-images/")) {
    const path = prod.image_url.split("/product-images/")[1]?.split("?")[0];
    if (path) await supabase.storage.from("product-images").remove([path]);
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/katalog");
  revalidatePath("/");
  revalidatePath("/admin/produk");
  return { ok: true };
}

/**
 * Unggah foto produk ke Supabase Storage bucket `product-images`.
 * Return public URL. Dipanggil dari form admin.
 */
export async function uploadProductImage(formData: FormData): Promise<{ ok: boolean; url?: string; error?: string }> {
  const supabase = await requireAdmin();
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { ok: false, error: "Pilih file foto dulu" };
  if (file.size > 5 * 1024 * 1024) return { ok: false, error: "Maksimal 5 MB" };
  if (!file.type.startsWith("image/")) return { ok: false, error: "File harus gambar" };

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `products/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) return { ok: false, error: error.message };

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
