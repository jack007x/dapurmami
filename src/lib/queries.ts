import "server-only";
import { cache } from "react";

/**
 * Helper query untuk Server Components publik.
 * TIDAK memakai "use server" — ini modul biasa, bukan Server Action.
 *
 * Memakai `createPublicClient` (tanpa cookies) supaya route boleh di-ISR:
 * data katalog tidak bergantung sesi, jadi tidak perlu dynamic rendering.
 * Sebelumnya `createServerClient` memanggil `await cookies()` → semua halaman
 * publik jadi dynamic, X-Vercel-Cache selalu MISS, DB di-query tiap request.
 */
import { createPublicClient } from "@/lib/supabase/public";

export type ProductWithCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  variants: { name: string; price_delta: number }[];
  is_featured: boolean;
  category: { name: string; slug: string } | null;
};

// Satu sumber kolom select: hindari duplikasi string & lupa update di 3 tempat.
const PRODUCT_COLUMNS =
  "id, name, slug, description, price, image_url, variants, is_featured, category:categories(name, slug)";

export const getProducts = cache(
  async (
    opts: { category?: string; featuredOnly?: boolean } = {}
  ): Promise<ProductWithCategory[]> => {
    const supabase = createPublicClient();

    let query = supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (opts.category) query = query.eq("categories.slug", opts.category);
    if (opts.featuredOnly) query = query.eq("is_featured", true);

    const { data, error } = await query;
    if (error) {
      console.error("getProducts:", error.message);
      return [];
    }
    return (data ?? []) as unknown as ProductWithCategory[];
  }
);

/**
 * Di-cache per-request dengan React `cache()`: dipanggil dua kali
 * (generateMetadata + render halaman) → hanya satu query DB.
 */
export const getProductBySlug = cache(
  async (slug: string): Promise<ProductWithCategory | null> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      console.error("getProductBySlug:", error.message);
      return null;
    }
    return (data as unknown as ProductWithCategory) ?? null;
  }
);

export async function getCategories(): Promise<{ id: string; name: string; slug: string }[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("getCategories:", error.message);
    return [];
  }
  return data ?? [];
}
