import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Pesanan Diterima",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;
  const adminWa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "6282173211826";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="size-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-primary">Pesanan Diterima!</h1>
          {order && (
            <p className="text-muted-foreground">
              Kode pesanan kamu:{" "}
              <span className="font-mono font-bold text-foreground">{order}</span>
            </p>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">
            Pesanan sudah kami simpan. Jika jendela WhatsApp belum terbuka, klik
            tombol di bawah untuk mengirim detail pesanan ke admin.
          </p>
          <div className="flex w-full flex-col gap-2 pt-2">
            <Button asChild size="lg">
              <a href={`https://wa.me/${adminWa}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Buka WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link href="/katalog">Kembali ke katalog</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
