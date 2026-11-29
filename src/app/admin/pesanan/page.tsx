import type { Metadata } from "next";
import { getAdminOrdersWithItems } from "@/actions/orders";
import { OrdersTable } from "@/components/admin/orders-table";

export const metadata: Metadata = {
  title: "Pesanan",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrdersWithItems();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Pesanan</h1>
        <p className="text-muted-foreground">{orders.length} pesanan terbaru.</p>
      </div>
      <OrdersTable
        orders={orders.map((o) => ({
          id: o.id,
          order_code: o.order_code,
          customer_name: o.customer_name,
          customer_phone: o.customer_phone,
          pickup_method: o.pickup_method,
          address: o.address,
          notes: o.notes,
          total_amount: o.total_amount,
          status: o.status,
          created_at: o.created_at,
          items: (o.items ?? []).map((i) => ({
            product_name: i.product_name,
            variant: i.variant,
            quantity: i.quantity,
            unit_price: i.unit_price,
          })),
        }))}
      />
    </div>
  );
}
