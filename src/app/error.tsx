"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Error boundary global (App Router) — me-render di DALAM root layout,
 * jadi tanpa <html>/<body> (itu domain global-error.tsx).
 *
 * Dibutuhkan karena query server yang gagal (mis. DB outage) sempat
 * di-swalllow ke [] → storefront kosong + HTTP 200, tanpa sinyal apa pun.
 * Sekarang error melewati boundary ini; Next ikut mencatat ke runtime log.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-8" />
      </div>
      <h1 className="text-2xl font-bold text-primary">Terjadi kesalahan</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Halaman ini gagal dimuat. Coba lagi sebentar.
      </p>
      <Button onClick={() => reset()} className="gap-2">
        <RefreshCw className="size-4" /> Coba lagi
      </Button>
    </div>
  );
}
