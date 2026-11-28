/**
 * Buat akun admin pertama untuk Dapur Mami.
 *
 * PAKAI:
 *   node scripts/create-admin.mjs "nama" "email@contoh.com" "passwordKuat"
 *
 * Script ini memakai SUPABASE_SERVICE_ROLE_KEY (bypass RLS) untuk:
 *   1. membuat user di Supabase Auth
 *   2. mendaftarkan user itu ke tabel public.admins
 *
 * Password TIDAK dikirim ke mana pun selain Supabase.
 */

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.error("Pemakaian: node scripts/create-admin.mjs \"Nama\" \"email\" \"password\"");
  process.exit(1);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Error: env belum terisi.\n" +
      "Salin .env.example jadi .env.local lalu isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY,\n" +
      "atau jalankan `vercel env pull` di folder proyek."
  );
  process.exit(1);
}

async function main() {
  // 1. Buat user Auth
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("Gagal membuat user Auth:", data.error_description || data.msg || data);
    process.exit(1);
  }

  const userId = data.id;
  console.log("User Auth dibuat:", userId);

  // 2. Daftarkan ke tabel admins
  const res2 = await fetch(`${SUPABASE_URL}/rest/v1/admins`, {
    method: "POST",
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({ user_id: userId, name }),
  });

  if (!res2.ok) {
    const err = await res2.text();
    console.error("Gagal menambah ke tabel admins:", err);
    console.error("User Auth SUDAH dibuat. Tambahkan manual ke tabel admins dengan user_id:", userId);
    process.exit(1);
  }

  console.log("Selesai. Admin siap login di /admin/login dengan email & password tadi.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
