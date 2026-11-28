import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import type { ProductWithCategory } from "@/lib/queries";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";

/** Server Component — render katalog tanpa JS klien. */
export function ProductCard({ product }: { product: ProductWithCategory }) {
  const hasVariants = product.variants?.length > 0;

  return (
    <Card className="group overflow-hidden pt-0 pb-0 gap-0 transition-all hover:shadow-lg hover:-translate-y-0.5">
      <Link href={`/produk/${product.slug}`} className="block relative aspect-square bg-muted">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🍰</div>
        )}
        {product.is_featured && (
          <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-[0.7rem] font-semibold text-primary-foreground">
            Favorit
          </span>
        )}
      </Link>

      <CardContent className="p-4 pb-2">
        <Link href={`/produk/${product.slug}`}>
          <h3 className="font-semibold leading-tight text-foreground group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-accent font-bold">
          {formatRupiah(product.price)}
        </p>
        {hasVariants && (
          <p className="mt-1 text-xs text-muted-foreground">
            {product.variants.length} varian
          </p>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <AddToCartButton
          product={{
            product_id: product.id,
            slug: product.slug,
            name: product.name,
            variant: hasVariants ? product.variants[0].name : "",
            unit_price: product.price,
            image_url: product.image_url,
          }}
          hasVariants={hasVariants}
          variants={product.variants ?? []}
        />
      </CardFooter>
    </Card>
  );
}
