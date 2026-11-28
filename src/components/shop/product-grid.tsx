import { ProductCard } from "@/components/shop/product-card";
import type { ProductWithCategory } from "@/lib/queries";

/** Server Component — grid responsif produk. */
export function ProductGrid({ products }: { products: ProductWithCategory[] }) {
  if (products.length === 0) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        <p className="text-lg">Belum ada produk.</p>
        <p className="text-sm">Segera hadir, cek lagi nanti ya 🍫</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
