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
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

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

/**
 * Kolom minimal untuk kartu produk (grid katalog, grid home, grid terkait).
 * `description` sengaja tak diambil: tak pernah dirender di kartu, jadi tidak
 * ikut membesarkan payload ISR yang juga di-serialize ke klien (KatalogFilter).
 */
const CARD_COLUMNS =
  "id, name, slug, price, image_url, is_featured, variants, category:categories(name, slug)";

export type CardProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
  is_featured: boolean;
  variants: { name: string; price_delta: number }[];
  category: { name: string; slug: string } | null;
};

function productsQuery(supabase: SupabaseClient<Database>, columns: string) {
  return supabase
    .from("products")
    .select(columns)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
}

/**
 * Satu sumber kolom select: hindari duplikasi string & lupa update di 3 tempat.
 */
const PRODUCT_COLUMNS =
  "id, name, slug, description, price, image_url, variants, is_featured, category:categories(name, slug)";

/** Grid produk (home + katalog). Hanya kolom kartu, tanpa description. */
export const getProducts = cache(
  async (opts: { category?: string; featuredOnly?: boolean } = {}): Promise<CardProduct[]> => {
    const supabase = createPublicClient();

    let query = productsQuery(supabase, CARD_COLUMNS);

    if (opts.category) query = query.eq("categories.slug", opts.category);
    if (opts.featuredOnly) query = query.eq("is_featured", true);

    const { data, error } = await query;
    if (error) {
      console.error("getProducts:", error.message);
      return [];
    }
    return (data ?? []) as unknown as CardProduct[];
  }
);

/**
 * Produk terkait untuk halaman detail: satu kategori, maks 4 kartu, kolom kartu.
 * `limit(5)` — cukup untuk 4 kartu + 1 yang nanti dibuang (produk sendiri).
 * Index pendukung: products_category_active_sort_idx (migration 0007).
 */
export const getRelatedProducts = cache(
  async (categorySlug: string, excludeId: string): Promise<CardProduct[]> => {
    const supabase = createPublicClient();
    const { data, error } = await productsQuery(supabase, CARD_COLUMNS)
      .eq("categories.slug", categorySlug)
      .limit(5);

    if (error) {
      console.error("getRelatedProducts:", error.message);
      return [];
    }
    return ((data ?? []) as unknown as CardProduct[])
      .filter((p) => p.id !== excludeId)
      .slice(0, 4);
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
