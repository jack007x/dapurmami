import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getProducts, getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { ProductDetailActions } from "@/components/shop/product-detail-actions";
import { formatRupiah } from "@/lib/format";

export const revalidate = 60;

/**
 * Prerender semua slug produk saat build → halaman detail jadi static.
 * Produk baru otomatis muncul lewat ISR (revalidate 60s).
 */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return {
    title: product.name,
    description: product.description ?? `Pesan ${product.name} dari Dapur Mami.`,
    openGraph: {
      title: product.name,
      description: product.description ?? "",
      images: product.image_url ? [product.image_url] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // getProductBySlug di-cache per request (dipakai juga oleh generateMetadata).
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const variants = (product.variants ?? []) as { name: string; price_delta: number }[];
  // Query terpisah + limit 5: dulu memakai getProducts({category}) yang menarik
  // SELURUH kategori (lengkap dengan description) lalu menyaring 4 di JS.
  const related = product.category
    ? await getRelatedProducts(product.category.slug, product.id)
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2 md:mb-4">
        <Link href="/katalog">
          <ArrowLeft /> Kembali ke katalog
        </Link>
      </Button>

      {/* Gambar di atas pada layar HP, lalu info & aksi beli langsung di bawahnya. */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-muted md:hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl">🍰</div>
        )}
      </div>

      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div className="relative hidden aspect-square overflow-hidden rounded-3xl bg-muted md:block">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">🍰</div>
          )}
        </div>

        <div>
          {product.category && (
            <Badge variant="secondary" className="mb-2">
              {product.category.name}
            </Badge>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">
            {product.name}
          </h1>
          <p className="mt-2 text-2xl font-bold text-accent">
            {formatRupiah(product.price)}
          </p>

          {product.description && (
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          <div className="mt-6">
            <ProductDetailActions
              product={{
                product_id: product.id,
                slug: product.slug,
                name: product.name,
                variant: variants[0]?.name ?? "",
                unit_price: product.price,
                image_url: product.image_url,
              }}
              variants={variants}
            />
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Dibuat fresh sesuai pesanan. Pembayaran &amp; konfirmasi via WhatsApp.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-primary">Mungkin kamu suka</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <Link key={p.id} href={`/produk/${p.slug}`}>
                <Card className="group overflow-hidden pt-0 gap-0 transition-all hover:shadow-lg">
                  <div className="relative aspect-square bg-muted">
                    {p.image_url ? (
                      <Image
                        src={p.image_url}
                        alt={p.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl">🍰</div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-sm font-bold text-accent">{formatRupiah(p.price)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
