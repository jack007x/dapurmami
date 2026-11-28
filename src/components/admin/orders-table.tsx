"use client";

import { useState, useTransition, Fragment } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { updateOrderStatus } from "@/actions/orders";
import { orderStatusValues, type OrderStatus } from "@/lib/validations";

const STATUS_LABEL: Record<OrderStatus, { label: string; variant: "secondary" | "default" | "destructive" | "outline" }> = {
  pending: { label: "Baru", variant: "secondary" },
  confirmed: { label: "Dikonfirmasi", variant: "default" },
  baking: { label: "Dibuat", variant: "default" },
  done: { label: "Selesai", variant: "outline" },
  cancelled: { label: "Batal", variant: "destructive" },
};

type OrderRow = {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  pickup_method: "delivery" | "pickup";
  address: string | null;
  notes: string | null;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  items: { product_name: string; variant: string | null; quantity: number; unit_price: number }[];
};

export function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, start] = useTransition();
  const [expanded, setExpanded] = useState<string | null>(null);

  function onStatusChange(id: string, status: string) {
    setPendingId(id);
    start(async () => {
      const res = await updateOrderStatus(id, status);
      setPendingId(null);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Status diperbarui.");
      router.refresh();
    });
  }

  if (orders.length === 0) {
    return <p className="py-12 text-center text-muted-foreground">Belum ada pesanan masuk.</p>;
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kode</TableHead>
            <TableHead>Pelanggan</TableHead>
            <TableHead className="hidden md:table-cell">Metode</TableHead>
            <TableHead className="hidden sm:table-cell">Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden lg:table-cell">Waktu</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((o) => {
            const open = expanded === o.id;
            return (
              <Fragment key={o.id}>
                <TableRow
                  className="cursor-pointer"
                  onClick={() => setExpanded(open ? null : o.id)}
                >
                  <TableCell className="font-mono text-xs">{o.order_code}</TableCell>
                  <TableCell>
                    <div className="font-medium">{o.customer_name}</div>
                    <div className="text-xs text-muted-foreground">{o.customer_phone}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {o.pickup_method === "delivery" ? "Diantar" : "Ambil"}
                  </TableCell>
                  <TableCell className="hidden font-semibold text-accent sm:table-cell">
                    {formatRupiah(o.total_amount)}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <select
                      value={o.status}
                      disabled={pendingId === o.id}
                      onChange={(e) => onStatusChange(o.id, e.target.value)}
                      className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                    >
                      {orderStatusValues.map((v) => (
                        <option key={v} value={v}>
                          {STATUS_LABEL[v].label}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                    {formatTanggal(o.created_at)}
                  </TableCell>
                </TableRow>

                {open && (
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableCell colSpan={6}>
                      <div className="space-y-2 py-2">
                        {o.pickup_method === "delivery" && o.address && (
                          <p className="text-sm">
                            <span className="font-medium">Alamat:</span> {o.address}
                          </p>
                        )}
                        {o.notes && (
                          <p className="text-sm">
                            <span className="font-medium">Catatan:</span> {o.notes}
                          </p>
                        )}
                        <ul className="space-y-1">
                          {o.items.map((it, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground">
                              {it.product_name}
                              {it.variant && ` (${it.variant})`} × {it.quantity} ={" "}
                              <span className="text-foreground">
                                {formatRupiah(it.unit_price * it.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <a
                          href={`https://wa.me/${o.customer_phone.replace(/^0/, "62").replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex text-sm font-medium text-primary hover:underline"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
