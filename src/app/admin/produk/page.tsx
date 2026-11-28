import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";
import { ProductRowActions } from "@/components/admin/product-row-actions";

export const metadata: Metadata = {
  title: "Kelola Produk",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: products } = await supabase
    .from("products")
    .select("id, name, slug, price, image_url, is_active, is_featured, category:categories(name)")
    .order("sort_order", { ascending: true });

  const list = products ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Produk</h1>
          <p className="text-muted-foreground">{list.length} produk terdaftar.</p>
        </div>
        <Button asChild>
          <Link href="/admin/produk/baru">
            <Plus /> Tambah Produk
          </Link>
        </Button>
      </div>

      {list.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Belum ada produk. Klik “Tambah Produk” untuk mulai.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((p) => {
            const cat = Array.isArray(p.category) ? p.category[0] : p.category;
            return (
              <Card key={p.id} className="py-0">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {p.image_url ? (
                      <Image src={p.image_url} alt={p.name} fill sizes="64px" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xl">🍰</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{p.name}</p>
                      {!p.is_active && <Badge variant="secondary">Nonaktif</Badge>}
                      {p.is_featured && <Badge variant="default">Favorit</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {cat?.name ?? "Tanpa kategori"} · {formatRupiah(p.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button asChild variant="ghost" size="icon" aria-label="Edit">
                      <Link href={`/admin/produk/${p.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ProductRowActions id={p.id} name={p.name} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
