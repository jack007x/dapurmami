import Link from "next/link";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/shop/product-grid";
import { getProducts, getCategories } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Katalog",
  description: "Semua brownies Dapur Mami — kukus, panggang, dan kekinian.",
};

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ category: kategori }),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-primary">Katalog Brownies</h1>
      <p className="mt-1 text-muted-foreground">
        Semua dibuat fresh sesuai pesanan.
      </p>

      {/* Filter kategori */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/katalog">
          <span
            className={cn(
              "inline-flex rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              !kategori
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:border-primary/40"
            )}
          >
            Semua
          </span>
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/katalog?kategori=${c.slug}`}>
            <span
              className={cn(
                "inline-flex rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                kategori === c.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {c.name}
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
