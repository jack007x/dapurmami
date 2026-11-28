"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart, itemKey } from "@/components/cart/cart-provider";
import { formatRupiah } from "@/lib/format";

export function CartButton() {
  const { count } = useCart();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Buka keranjang" className="relative">
          <ShoppingBag className="size-5" />
          {count > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.7rem] font-bold text-primary-foreground">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <CartSheetContent />
    </Sheet>
  );
}

function CartSheetContent() {
  const { items, total, setQty, remove, hydrated } = useCart();

  return (
    <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
      <SheetHeader>
        <SheetTitle className="flex items-center gap-2">
          <ShoppingBag className="size-5" /> Keranjang
        </SheetTitle>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-4">
        {!hydrated ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Memuat…</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <ShoppingBag className="size-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">Keranjang masih kosong.</p>
            <Link href="/katalog" className="text-sm font-medium text-primary hover:underline">
              Lihat katalog →
            </Link>
          </div>
        ) : (
          <ul className="space-y-4 py-2">
            {items.map((item) => {
              const key = itemKey(item);
              return (
                <li key={key} className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {item.image_url ? (
                      <Image src={item.image_url} alt={item.name} fill sizes="64px" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xl">🍰</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    {item.variant && (
                      <p className="text-xs text-muted-foreground">{item.variant}</p>
                    )}
                    <p className="mt-0.5 text-sm font-semibold text-accent">
                      {formatRupiah(item.unit_price * item.qty)}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-7"
                        onClick={() => setQty(key, item.qty - 1)}
                        aria-label="Kurangi"
                      >
                        <Minus className="size-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.qty}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-7"
                        onClick={() => setQty(key, item.qty + 1)}
                        aria-label="Tambah"
                      >
                        <Plus className="size-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 ml-1 text-muted-foreground"
                        onClick={() => remove(key)}
                        aria-label="Hapus"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {items.length > 0 && (
        <SheetFooter className="border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-lg font-bold text-primary">{formatRupiah(total)}</span>
          </div>
          <Button asChild size="lg" className="w-full">
            <Link href="/checkout">Lanjut ke pemesanan</Link>
          </Button>
          <Separator />
          <p className="text-center text-xs text-muted-foreground">
            Pesanan dibuat fresh setiap hari 🍫
          </p>
        </SheetFooter>
      )}
    </SheetContent>
  );
}
