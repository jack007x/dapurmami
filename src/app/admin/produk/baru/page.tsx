import type { Metadata } from "next";
import { requireAdmin, getCategoryOptions } from "@/lib/supabase/guard";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "Tambah Produk",
  robots: { index: false, follow: false },
};

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const categories = await getCategoryOptions(supabase);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Tambah Produk</h1>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
