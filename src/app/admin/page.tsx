import Link from "next/link";
import type { Metadata } from "next";
import { Package, ShoppingBag, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminOrders, getAdminStats } from "@/actions/orders";
import { formatRupiah, formatTanggal } from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, { label: string; variant: "secondary" | "default" | "destructive" | "outline" }> = {
  pending: { label: "Baru", variant: "secondary" },
  confirmed: { label: "Dikonfirmasi", variant: "default" },
  baking: { label: "Dibuat", variant: "default" },
  done: { label: "Selesai", variant: "outline" },
  cancelled: { label: "Batal", variant: "destructive" },
};

export default async function AdminDashboard() {
  const [stats, orders] = await Promise.all([getAdminStats(), getAdminOrders()]);
  const recent = orders.slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Dashboard</h1>
        <p className="text-muted-foreground">Ringkasan toko kamu hari ini.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<ShoppingBag className="size-4" />}
          label="Pesanan Baru"
          value={String(stats.pending)}
          accent
        />
        <StatCard
          icon={<Package className="size-4" />}
          label="Total Produk"
          value={String(stats.products)}
        />
        <StatCard
          icon={<Clock className="size-4" />}
          label="Sedang Dibuat"
          value={String(stats.baking)}
        />
        <StatCard
          icon={<TrendingUp className="size-4" />}
          label="Pesanan Selesai"
          value={String(stats.done)}
        />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-lg">Pesanan Terbaru</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/pesanan">Lihat semua</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">Belum ada pesanan.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((o) => {
                const s = STATUS_LABEL[o.status] ?? STATUS_LABEL.pending;
                return (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{o.customer_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {o.order_code} · {formatTanggal(o.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-semibold text-accent">
                        {formatRupiah(o.total_amount)}
                      </span>
                      <Badge variant={s.variant}>{s.label}</Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <Card className={accent ? "border-primary/30 bg-primary/5" : undefined}>
      <CardContent className="flex items-center gap-3 p-4">
        <div className={`flex size-10 items-center justify-center rounded-xl ${accent ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-primary">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
