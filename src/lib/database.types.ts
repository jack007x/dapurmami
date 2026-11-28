/**
 * Tipe database Supabase — placeholder manual yang cocok dengan
 * supabase/migrations/*.sql
 *
 * ponytail: dibuat manual karena belum ada project Supabase untuk
 * `supabase gen types`. Saat project sudah ada & di-link, jalankan
 *   pnpm db:types
 * (script `supabase gen types typescript --linked > src/lib/database.types.ts`)
 * lalu file ini otomatis tertimpa dengan tipe asli yang identik bentuknya.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProductVariant = { name: string; price_delta: number };

export type PickupMethod = "delivery" | "pickup";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "baking"
  | "done"
  | "cancelled";

export type Database = {
  public: {
    Tables: {
      admins: {
        Row: { user_id: string; name: string | null; created_at: string };
        Insert: { user_id: string; name?: string | null; created_at?: string };
        Update: { name?: string | null };
        Relationships: [],
      };
      categories: {
        Row: {
          id: string; name: string; slug: string;
          sort_order: number; created_at: string;
        };
        Insert: { id?: string; name: string; slug: string; sort_order?: number; created_at?: string };
        Update: { name?: string; slug?: string; sort_order?: number };
        Relationships: [],
      };
      products: {
        Row: {
          id: string; name: string; slug: string;
          description: string | null; price: number;
          category_id: string | null; image_url: string | null;
          variants: Json; is_active: boolean; is_featured: boolean;
          sort_order: number; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; name: string; slug: string;
          description?: string | null; price: number;
          category_id?: string | null; image_url?: string | null;
          variants?: Json; is_active?: boolean; is_featured?: boolean;
          sort_order?: number; created_at?: string; updated_at?: string;
        };
        Update: {
          name?: string; slug?: string; description?: string | null;
          price?: number; category_id?: string | null; image_url?: string | null;
          variants?: Json; is_active?: boolean; is_featured?: boolean; sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey",
            columns: ["category_id"],
            isOneToOne: false,
            referencedRelation: "categories",
            referencedColumns: ["id"],
          },
        ],
      };
      orders: {
        Row: {
          id: string; order_code: string;
          customer_name: string; customer_phone: string;
          address: string | null; notes: string | null;
          pickup_method: PickupMethod; total_amount: number;
          status: OrderStatus; created_at: string;
        };
        Insert: {
          id?: string; order_code?: string;
          customer_name: string; customer_phone: string;
          address?: string | null; notes?: string | null;
          pickup_method?: PickupMethod; total_amount?: number;
          status?: OrderStatus; created_at?: string;
        };
        Update: {
          customer_name?: string; customer_phone?: string;
          address?: string | null; notes?: string | null;
          pickup_method?: PickupMethod; status?: OrderStatus;
        };
        Relationships: [],
      };
      order_items: {
        Row: {
          id: string; order_id: string; product_id: string | null;
          product_name: string; variant: string | null;
          quantity: number; unit_price: number; subtotal: number;
        };
        Insert: {
          id?: string; order_id: string; product_id?: string | null;
          product_name: string; variant?: string | null;
          quantity: number; unit_price: number; subtotal: number;
        };
        Update: { quantity?: number };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey",
            columns: ["order_id"],
            isOneToOne: false,
            referencedRelation: "orders",
            referencedColumns: ["id"],
          },
          {
            foreignKeyName: "order_items_product_id_fkey",
            columns: ["product_id"],
            isOneToOne: false,
            referencedRelation: "products",
            referencedColumns: ["id"],
          },
        ],
      };
    },
    // GenericSchema mewajibkan Tables, Views, Functions. Tanpa Views → Schema
    // gagal memenuhi constraint dan semua query jadi `never`.
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    Views: {},
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      create_order_with_items: {
        Args: {
          p_customer_name: string;
          p_customer_phone: string;
          p_address: string;
          p_notes: string;
          p_pickup_method: string;
          p_items: Json;
        };
        Returns: { order_id: string; order_code: string; total_amount: number }[];
      };
    };
  };
};
