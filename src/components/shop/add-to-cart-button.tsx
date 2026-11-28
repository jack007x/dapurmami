"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCart, type CartItem } from "@/components/cart/cart-provider";
import { formatRupiah } from "@/lib/format";

type Variant = { name: string; price_delta: number };

export function AddToCartButton({
  product,
  hasVariants,
  variants,
  className,
}: {
  product: Omit<CartItem, "qty">;
  hasVariants: boolean;
  variants?: Variant[];
  className?: string;
}) {
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);

  function quickAdd() {
    add(product, 1);
  }

  function addWithVariant() {
    const v = variants?.[selected];
    if (!v) return;
    add({ ...product, variant: v.name, unit_price: product.unit_price + (v.price_delta ?? 0) }, 1);
    setOpen(false);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            size="sm"
            className={className}
            onClick={(e) => {
              if (hasVariants) return; // biarkan dialog buka
              e.preventDefault();
              quickAdd();
            }}
          >
            <Plus /> {hasVariants ? "Pilih" : "Keranjang"}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pilih varian</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {variants?.map((v, idx) => (
              <label
                key={v.name}
                className="flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted has-[input:checked]:border-primary has-[input:checked]:bg-primary/5"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="variant"
                    className="accent-primary"
                    checked={idx === selected}
                    onChange={() => setSelected(idx)}
                  />
                  <span className="font-medium">{v.name}</span>
                </span>
                <span className="text-sm text-muted-foreground">
                  {v.price_delta > 0 ? `+${formatRupiah(v.price_delta)}` : "—"}
                </span>
              </label>
            ))}
          </div>
          <Button onClick={addWithVariant} className="w-full">
            Tambah ke keranjang
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
