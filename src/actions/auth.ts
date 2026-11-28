"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(email: string, password: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false as const, error: error.message };

  // is_admin() = security definer → bebas dari rekursi RLS.
  const { data: isAdmin, error: errAdmin } = await supabase.rpc("is_admin");
  if (errAdmin || !isAdmin) {
    await supabase.auth.signOut();
    return { ok: false as const, error: "Akun ini bukan admin Dapur Mami." };
  }

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/admin/login");
}

/** Ambil user admin yang sedang login (untuk Server Component). */
export async function getAdminUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return null;

  const { data: admin } = await supabase
    .from("admins")
    .select("name")
    .eq("user_id", user.id)
    .maybeSingle();
  return { email: user.email ?? "", name: admin?.name ?? "Admin" };
}
