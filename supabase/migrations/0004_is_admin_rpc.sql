-- 0004_is_admin_rpc.sql
-- expose is_admin() sebagai RPC supaya client/server bisa cek role tanpa kena RLS rekursi.

grant execute on function public.is_admin() to authenticated, anon;
