"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, type CartItem } from "@/components/cart/cart-provider";
import { QtyStepper, VariantPicker, type Variant } from "@/components/shop/variant-picker";
import { formatRupiah } from "@/lib/format";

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
          <VariantPicker variants={variants} selected={selected} onSelect={setSelected} />
        </div>
      )}

      <div className="flex items-center gap-4">
        <QtyStepper qty={qty} onChange={setQty} />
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
