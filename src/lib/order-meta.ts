/**
 * Konstanta tampilan untuk pesanan. Dipisah dari validations.ts supaya
 * komponen klien (orders-table, checkout-form) tidak ikut memuat zod
 * hanya demi label status & metode pickup.
 */
export const orderStatusValues = [
  "pending",
  "confirmed",
  "baking",
  "done",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatusValues)[number];

/** Satu sumber untuk label + warna badge status pesanan (dashboard & tabel admin). */
export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "secondary" | "default" | "destructive" | "outline" }
> = {
  pending: { label: "Baru", variant: "secondary" },
  confirmed: { label: "Dikonfirmasi", variant: "default" },
  baking: { label: "Dibuat", variant: "default" },
  done: { label: "Selesai", variant: "outline" },
  cancelled: { label: "Batal", variant: "destructive" },
};

/** Label metode pickup, dipakai di form checkout & tabel pesanan. */
export const PICKUP_METHOD_LABEL = {
  pickup: "Ambil sendiri",
  delivery: "Diantar",
} as const;
