/** Bangun URL WhatsApp dengan template pesanan. */

export type WaOrderPayload = {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  pickupMethod: "delivery" | "pickup";
  address?: string | null;
  notes?: string | null;
  items: { name: string; variant?: string | null; quantity: number; unit_price: number; subtotal: number }[];
  total: number;
};

const ADMIN_WA = process.env.NEXT_PUBLIC_ADMIN_WA ?? "6282173211826";

export function buildWhatsAppUrl(payload: WaOrderPayload): string {
  const lines: string[] = [
    "Halo Dapur Mami! 🍫",
    "",
    `Saya mau pesan (Kode: *${payload.orderCode}*):`,
    "",
  ];

  for (const it of payload.items) {
    const varLabel = it.variant ? ` (${it.variant})` : "";
    lines.push(
      `• ${it.name}${varLabel} ×${it.quantity} = Rp ${it.subtotal.toLocaleString("id-ID")}`
    );
  }

  lines.push("", `*Total: Rp ${payload.total.toLocaleString("id-ID")}*`);
  lines.push("", "Data pemesan:", `Nama: ${payload.customerName}`);
  lines.push(`No. HP: ${payload.customerPhone}`);
  lines.push(`Metode: ${payload.pickupMethod === "delivery" ? "Diantar" : "Ambil sendiri"}`);
  if (payload.pickupMethod === "delivery" && payload.address) {
    lines.push(`Alamat: ${payload.address}`);
  }
  if (payload.notes) lines.push(`Catatan: ${payload.notes}`);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${ADMIN_WA}?text=${text}`;
}
