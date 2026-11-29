import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

/**
 * Guard untuk Server Action admin. Satu tempat untuk:
 * - ambil client SSR (cookies)
 * - pastikan ada sesi user, kalau tidak → redirect login
 * - pastikan user ada di tabel `admins`, kalau bukan → redirect login
 * `is_admin()` = security definer → bebas dari rekursi RLS.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");

  return { supabase, user };
}

/**
 * Daftar kategori untuk <ProductForm> — dipakai halaman baru & edit.
 * Menerima client supaya tidak membuat client kedua di halaman yang sama.
 */
export async function getCategoryOptions(supabase: SupabaseClient<Database>) {
  const { data } = await supabase.from("categories").select("id, name").order("sort_order");
  return data ?? [];
}
