import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin, getCategoryOptions } from "@/lib/supabase/guard";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "Edit Produk",
  robots: { index: false, follow: false },
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: product }, categories] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    getCategoryOptions(supabase),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Edit: {product.name}</h1>
      <ProductForm
        productId={product.id}
        categories={categories ?? []}
        initial={{
          name: product.name,
          description: product.description ?? "",
          price: product.price,
          category_id: product.category_id,
          image_url: product.image_url ?? "",
          variants: (product.variants as { name: string; price_delta: number }[]) ?? [],
          is_active: product.is_active,
          is_featured: product.is_featured,
        }}
      />
    </div>
  );
}
