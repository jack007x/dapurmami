"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, type CartItem } from "@/components/cart/cart-provider";
import { formatRupiah } from "@/lib/format";

type Variant = { name: string; price_delta: number };

export function ProductDetailActions({
  product,
  variants,
}: {
  product: Omit<CartItem, "qty">;
  variants: Variant[];
}) {
  const { add } = useCart();
  const [selected, setSelected] = useState(0);
  const [qty, setQty] = useState(1);

  const v = variants[selected] ?? { name: "", price_delta: 0 };
  const unitPrice = product.unit_price + (v.price_delta ?? 0);

  function addToCart() {
    add({ ...product, variant: v.name, unit_price: unitPrice }, qty);
  }

  return (
    <div className="space-y-4">
      {variants.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">Pilih varian</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant, idx) => (
              <button
                key={variant.name}
                type="button"
                onClick={() => setSelected(idx)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  idx === selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40"
                }`}
              >
                {variant.name}
                {variant.price_delta > 0 && ` (+${formatRupiah(variant.price_delta)})`}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 rounded-full border border-border p-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            onClick={() => setQty(Math.max(1, qty - 1))}
            aria-label="Kurangi"
          >
            <Minus className="size-4" />
          </Button>
          <span className="w-8 text-center font-medium">{qty}</span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            onClick={() => setQty(Math.min(50, qty + 1))}
            aria-label="Tambah"
          >
            <Plus className="size-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Total: <span className="font-bold text-primary">{formatRupiah(unitPrice * qty)}</span>
        </p>
      </div>

      <Button size="lg" className="w-full" onClick={addToCart}>
        <ShoppingBag /> Tambah ke Keranjang
      </Button>
    </div>
  );
}
