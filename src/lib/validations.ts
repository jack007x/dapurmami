import { z } from "zod";

export const variantSchema = z.object({
  name: z.string().min(1, "Nama varian wajib diisi"),
  price_delta: z.coerce.number().int().min(0, "Tidak boleh negatif"),
});

/** Form tambah/edit produk (dashboard admin) */
export const productSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  description: z.string().max(1000).optional().or(z.literal("")),
  price: z.coerce.number().int().min(1000, "Harga minimal Rp 1.000"),
  category_id: z.string().uuid("Pilih kategori").nullable().optional(),
  image_url: z.string().optional().or(z.literal("")),
  variants: z.array(variantSchema).default([]),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});
export type ProductFormValues = z.infer<typeof productSchema>;

/** Item dalam keranjang yang dikirim ke server saat checkout */
export const cartItemSchema = z.object({
  product_id: z.string().uuid(),
  variant: z.string().default(""),
  quantity: z.coerce.number().int().min(1).max(50),
});

/** Form checkout — hanya data pemesan (item divalidasi terpisah di server) */
export const checkoutSchema = z.object({
  customer_name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  customer_phone: z
    .string()
    .min(9, "Nomor HP tidak valid")
    .max(20)
    .regex(/^(\+?62|0)[0-9]{8,13}$/, "Gunakan format 08xx / +62xx"),
  pickup_method: z.enum(["delivery", "pickup"]),
  address: z.string().max(500).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
});
export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

/** Payload penuh yang sampai ke server action (form + item keranjang) */
export const orderPayloadSchema = checkoutSchema.extend({
  items: z.array(cartItemSchema).min(1, "Keranjang kosong"),
});

export const orderStatusValues = [
  "pending",
  "confirmed",
  "baking",
  "done",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatusValues)[number];
