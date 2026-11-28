-- 0002_rls.sql — Dapur Mami

alter table public.admins      enable row level security;
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Apakah user saat ini admin? security definer agar bisa baca tabel admins.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- ADMINS
create policy "admin read own admins row" on public.admins
  for select using (user_id = auth.uid());
create policy "admin insert self" on public.admins
  for insert with check (user_id = auth.uid());

-- CATEGORIES: baca publik, tulis admin
create policy "public read categories" on public.categories
  for select using (true);
create policy "admin write categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- PRODUCTS: publik baca yang aktif, admin semua
create policy "public read active products" on public.products
  for select using (is_active or public.is_admin());
create policy "admin write products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- ORDERS: siapa pun create, admin lihat & ubah
create policy "anyone create order" on public.orders
  for insert with check (true);
create policy "admin read orders" on public.orders
  for select using (public.is_admin());
create policy "admin update orders" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

create policy "anyone create order_items" on public.order_items
  for insert with check (true);
create policy "admin read order_items" on public.order_items
  for select using (public.is_admin());
create policy "admin update order_items" on public.order_items
  for update using (public.is_admin()) with check (public.is_admin());

-- ---- STORAGE: bucket foto produk (public read, admin-only write) ----
insert into storage.buckets (id, name, public) values ('product-images','product-images', true)
  on conflict (id) do nothing;

create policy "public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "admin upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

create policy "admin update product images" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_admin());

create policy "admin delete product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());
