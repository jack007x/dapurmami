import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/**
 * Client service-role: bypass RLS.
 * ⚠️ HANYA di Server Actions / Route Handler. Jangan pernah diekspor ke klien.
 * Dipakai untuk operasi storage yang butuh hak penuh (hapus foto lama, dsb).
 */
export function createAdminClient(): SupabaseClient<Database> {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
