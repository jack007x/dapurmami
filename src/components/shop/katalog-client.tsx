"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { cn } from "@/lib/utils";
import type { ProductWithCategory } from "@/lib/queries";

/**
 * Subscribe ke ?kategori= di URL sebagai sumber state (sistem eksternal).
 * Menggunakan useSyncExternalStore agar aman SSR + tidak memanggil setState
 * di dalam effect.
 */
function useKategoriParam(): string | null {
  return useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("popstate", onStoreChange);
      return () => window.removeEventListener("popstate", onStoreChange);
    },
    () => new URLSearchParams(window.location.search).get("kategori"),
    () => null // server snapshot
  );
}

/**
 * Filter kategori di sisi klien + sinkron ke URL via history.replaceState.
 *
 * Kenapa bukan searchParams di server: membaca `searchParams` memaksa route
 * dynamic → query DB tiap klik kategori. Katalog kecil, jadi kirim sekali
 * (static + ISR) lalu saring di klien; kategori tetap deep-linkable lewat URL.
 *
 * ponytail: bila katalog tumbuh ke ratusan produk, kembalikan filter server.
 */
export function KatalogFilter({
  products,
  categories,
}: {
  products: ProductWithCategory[];
  categories: { id: string; name: string; slug: string }[];
}) {
  const active = useKategoriParam();

  const filtered = useMemo(
    () => (active ? products.filter((p) => p.category?.slug === active) : products),
    [active, products]
  );

  const select = (slug: string | null) => {
    const url = slug ? `/katalog?kategori=${slug}` : "/katalog";
    window.history.pushState(null, "", url);
    // pushState tidak memicu popstate; paksa sinkron ulang snapshot.
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const pill = (isActive: boolean) =>
    cn(
      "inline-flex cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
      isActive
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-background text-muted-foreground hover:border-primary/40"
    );

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => select(null)} className={pill(!active)}>
          Semua
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => select(c.slug)}
            className={pill(active === c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="mt-8">
        <ProductGrid products={filtered} />
      </div>
    </>
  );
}
