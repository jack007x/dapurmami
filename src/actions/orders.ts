"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/guard";
import { orderPayloadSchema } from "@/lib/validations";
import { orderStatusValues, type OrderStatus } from "@/lib/order-meta";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export type CreateOrderResult =
  | { ok: true; orderCode: string; whatsappUrl: string }
  | { ok: false; error: string };

/**
 * Buat pesanan baru dari keranjang publik.
 * Total & harga varian DIHITUNG server lewat RPC `create_order_with_items`
 * (anti manipulasi harga). Template WhatsApp dibangun dari data DB, bukan klien.
 */
export async function createOrder(formData: FormData): Promise<CreateOrderResult> {
  const itemsRaw = formData.get("items") as string | null;
  let itemsParsed: unknown;
  try {
    itemsParsed = itemsRaw ? JSON.parse(itemsRaw) : [];
  } catch {
    return { ok: false, error: "Data keranjang tidak valid" };
  }

  const parsed = orderPayloadSchema.safeParse({
    customer_name: formData.get("customer_name"),
    customer_phone: formData.get("customer_phone"),
    pickup_method: formData.get("pickup_method") ?? "pickup",
    address: formData.get("address"),
    notes: formData.get("notes"),
    items: itemsParsed,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Form tidak valid" };
  }

  const supabase = await createClient();
  const d = parsed.data;

  const { data, error } = await supabase.rpc("create_order_with_items", {
    p_customer_name: d.customer_name,
    p_customer_phone: d.customer_phone,
    p_address: d.pickup_method === "delivery" ? (d.address ?? "") : "",
    p_notes: d.notes ?? "",
    p_pickup_method: d.pickup_method,
    p_items: d.items.map((i) => ({
      product_id: i.product_id,
      variant: i.variant,
      quantity: i.quantity,
    })),
  });

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Gagal membuat pesanan" };

  const order = data[0];

  // Ambil item TERAUTORISASI dari DB untuk template WA (bukan dari klien).
  const { data: items } = await supabase
    .from("order_items")
    .select("product_name, variant, quantity, unit_price, subtotal")
    .eq("order_id", order.order_id);

  const whatsappUrl = buildWhatsAppUrl({
    orderCode: order.order_code,
    customerName: d.customer_name,
    customerPhone: d.customer_phone,
    pickupMethod: d.pickup_method,
    address: d.pickup_method === "delivery" ? d.address : null,
    notes: d.notes,
    items: (items ?? []).map((it) => ({
      name: it.product_name,
      variant: it.variant,
      quantity: it.quantity,
      unit_price: it.unit_price,
      subtotal: it.subtotal,
    })),
    total: order.total_amount,
  });

  revalidatePath("/admin/pesanan");
  return { ok: true, orderCode: order.order_code, whatsappUrl };
}

/** Ubah status pesanan (admin). */
export async function updateOrderStatus(orderId: string, status: string) {
  const { supabase } = await requireAdmin();

  if (!orderStatusValues.includes(status as OrderStatus)) {
    return { ok: false as const, error: "Status tidak valid" };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status: status as OrderStatus })
    .eq("id", orderId);
  if (error) return { ok: false as const, error: error.message };

  revalidatePath("/admin/pesanan");
  return { ok: true as const };
}

/** Ringkasan angka untuk dashboard admin — dihitung di DB, bukan di app. */
export async function getAdminStats() {
  const { supabase } = await requireAdmin();

  // Sebelumnya: select semua baris lalu filter di JS → O(n) memori & transfer.
  // Sekarang: head+count per status, hanya angka yang lewat jaringan (4 query ringan, paralel).
  const countFor = (status?: string) => {
    let q = supabase.from("orders").select("id", { count: "exact", head: true });
    if (status) {
      const list = status.split(",") as readonly OrderStatus[];
      q = q.in("status", list);
    }
    return q;
  };

  const [pending, baking, done, products] = await Promise.all([
    countFor("pending"),
    countFor("confirmed,baking"),
    countFor("done"),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);

  return {
    pending: pending.count ?? 0,
    baking: baking.count ?? 0,
    done: done.count ?? 0,
    products: products.count ?? 0,
  };
}

/**
 * Daftar pesanan untuk dashboard: 8 baris teratas, tanpa join order_items.
 * Dulu mengambil 200 order + SEMUA itemnya hanya untuk render 8 baris nama+total.
 */
export async function getAdminOrders(limit = 8) {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("orders")
    .select("id, order_code, customer_name, total_amount, status, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getAdminOrders:", error.message);
    return [];
  }
  return data ?? [];
}

/**
 * Daftar pesanan untuk /admin/pesanan: butuh detail item, jadi join.
 * Dashboard memakai getAdminOrders() yang lebih ringan.
 */
export async function getAdminOrdersWithItems(limit = 200) {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getAdminOrdersWithItems:", error.message);
    return [];
  }
  return data ?? [];
}
