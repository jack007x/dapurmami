import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/**
 * Klien publik untuk Server Components yang TIDAK butuh sesi (katalog, detail
 * produk, kategori).
 *
 * Kenapa terpisah dari `server.ts`: `createServerClient` dari @supabase/ssr
 * memanggil `await cookies()`. Akses cookie membuat route menjadi DYNAMIC —
 * semua halaman publik pun jadi render ulang + query DB di tiap request
 * (X-Vercel-Cache: MISS, TTFB ~1.2s). Katalog data publik tak butuh cookie,
 * jadi cukup anon key + ISR (`revalidate`) → static shell + cache.
 */
export function createPublicClient(): SupabaseClient<Database> {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
