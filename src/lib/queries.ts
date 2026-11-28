import "server-only";

/**
 * Helper query untuk Server Components.
 * TIDAK memakai "use server" — ini modul biasa, bukan Server Action.
 */
import { createClient } from "@/lib/supabase/server";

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

export async function getProducts(opts: {
  category?: string;
  featuredOnly?: boolean;
} = {}): Promise<ProductWithCategory[]> {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("id, name, slug, description, price, image_url, variants, is_featured, category:categories(name, slug)")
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

export async function getProductBySlug(slug: string): Promise<ProductWithCategory | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, description, price, image_url, variants, is_featured, category:categories(name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("getProductBySlug:", error.message);
    return null;
  }
  return (data as unknown as ProductWithCategory) ?? null;
}

export async function getCategories(): Promise<{ id: string; name: string; slug: string }[]> {
  const supabase = await createClient();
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
