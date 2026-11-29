import type { Metadata } from "next";
import { KatalogFilter } from "@/components/shop/katalog-client";
import { getProducts, getCategories } from "@/lib/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Katalog",
  description: "Semua brownies Dapur Mami — kukus, panggang, dan kekinian.",
};

/**
 * Tanpa `searchParams`: halaman ini static + ISR. Filter kategori dikerjakan
 * klien (KatalogFilter) sehingga tidak ada query DB per klik kategori.
 */
export default async function KatalogPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-primary">Katalog Brownies</h1>
      <p className="mt-1 text-muted-foreground">Semua dibuat fresh sesuai pesanan.</p>
      <KatalogFilter products={products} categories={categories} />
    </div>
  );
}
