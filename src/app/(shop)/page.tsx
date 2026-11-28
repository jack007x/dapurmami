import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Truck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/shop/product-grid";
import { getProducts } from "@/lib/queries";

export const revalidate = 60;

export default async function HomePage() {
  const featured = await getProducts({ featuredOnly: true });
  const products = featured.length > 0 ? featured : await getProducts();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f5ede3] via-[#fdf8f3] to-[#f3e7d8]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" /> Dibuat fresh setiap hari
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-primary md:text-5xl">
              Brownies Legit, Dibuat Sesuai Pesanan
            </h1>
            <p className="mt-4 max-w-md text-muted-foreground">
              Kukus lembut atau panggang gurih — setiap potong dibuat fresh setelah
              kamu pesan. Tidak ada stok lama, hanya brownies terbaik untukmu.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/katalog">
                  Lihat Katalog <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="https://wa.me/6282173211826" target="_blank" rel="noopener noreferrer">
                  Pesan via WhatsApp
                </a>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Clock className="size-4 text-accent" /> Fresh setiap hari
              </span>
              <span className="flex items-center gap-2">
                <Truck className="size-4 text-accent" /> Antar / ambil sendiri
              </span>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl shadow-2xl">
            <Image
              src={products[0]?.image_url ?? "https://images.unsplash.com/photo-1606313564722-487f4b0b4c78?w=800&q=80"}
              alt="Brownies Dapur Mami"
              fill
              priority
              sizes="(max-width: 768px) 90vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Produk unggulan */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-primary md:text-3xl">Favorit Pembeli</h2>
            <p className="mt-1 text-muted-foreground">Paling sering dipesan 🍫</p>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/katalog">
              Semua <ArrowRight />
            </Link>
          </Button>
        </div>
        <ProductGrid products={products.slice(0, 8)} />
        <div className="mt-8 text-center sm:hidden">
          <Button asChild variant="outline">
            <Link href="/katalog">Lihat semua produk</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
