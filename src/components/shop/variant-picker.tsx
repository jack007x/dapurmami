"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/format";

export type Variant = { name: string; price_delta: number };

/** Label tambahan harga varian: 0/minus → "—", positif → "+Rp 1.000". */
export function variantDeltaLabel(delta: number): string {
  return delta > 0 ? `+${formatRupiah(delta)}` : "—";
}

/** Pemilih varian berbentuk pill. Sumber state dikontrol induk (controlled). */
export function VariantPicker({
  variants,
  selected,
  onSelect,
  className,
}: {
  variants: Variant[];
  selected: number;
  onSelect: (idx: number) => void;
  className?: string;
}) {
  if (variants.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {variants.map((variant, idx) => (
        <button
          key={variant.name}
          type="button"
          aria-pressed={idx === selected}
          onClick={() => onSelect(idx)}
          className={cn(
            "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            idx === selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background text-muted-foreground hover:border-primary/40"
          )}
        >
          {variant.name}
          {variant.price_delta > 0 && ` (${variantDeltaLabel(variant.price_delta)})`}
        </button>
      ))}
    </div>
  );
}

/** Stepper jumlah (1..maxQty). */
export function QtyStepper({
  qty,
  onChange,
  maxQty = 50,
}: {
  qty: number;
  onChange: (qty: number) => void;
  maxQty?: number;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-border p-1">
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-full"
        onClick={() => onChange(Math.max(1, qty - 1))}
        aria-label="Kurangi"
      >
        <Minus className="size-4" />
      </Button>
      <span className="w-8 text-center font-medium">{qty}</span>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-full"
        onClick={() => onChange(Math.min(maxQty, qty + 1))}
        aria-label="Tambah"
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}
