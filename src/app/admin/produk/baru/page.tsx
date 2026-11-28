import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "Tambah Produk",
  robots: { index: false, follow: false },
};

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("sort_order");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Tambah Produk</h1>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
