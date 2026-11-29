import Link from "next/link";
import { CakeSlice, Camera, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartButton } from "@/components/cart/cart-button";
import { CartProvider } from "@/components/cart/cart-provider";

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "Dapur Mami";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <CakeSlice className="size-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-primary">
              {SITE_NAME}
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <Link href="/" className="hover:text-primary transition-colors">Beranda</Link>
            <Link href="/katalog" className="hover:text-primary transition-colors">Katalog</Link>
            <Link href="/tentang" className="hover:text-primary transition-colors">Tentang</Link>
          </nav>

          <div className="flex items-center gap-1">
            <CartButton />
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu">
              <Menu className="size-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/60 bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <p className="font-bold text-primary">{SITE_NAME}</p>
              <p className="text-sm text-muted-foreground">
                Brownies dibuat fresh sesuai pesanan 🍫
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link href="/katalog" className="hover:text-primary">Katalog</Link>
              <a
                href="https://wa.me/6282173211826"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                WhatsApp
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:text-primary"
              >
                <Camera className="size-4" />
              </a>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} {SITE_NAME}. Dibuat dengan cinta &amp; coklat.
          </p>
        </div>
      </footer>
    </>
    </CartProvider>
  );
}
