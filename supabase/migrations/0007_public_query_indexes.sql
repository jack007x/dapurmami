-- 0007_public_query_indexes.sql
-- Index untuk pola query publik (lib/queries.ts). Semua partial pada is_active
-- karena halaman publik selalu memfilter is_active = true, dan admin membaca
-- lewat jalur lain (scan kecil, tabel ini juga kecil).

-- getProducts({category}) + getRelatedProducts: filter kategori + aktif, urut sort_order
create index if not exists products_category_active_sort_idx
  on public.products (category_id, sort_order, created_at desc)
  where is_active;

-- getProducts({featuredOnly}) / hero home
create index if not exists products_featured_active_idx
  on public.products (is_featured, sort_order)
  where is_active;



-- RLS "public read categories" mengevaluasi is_admin() per baris pada admin path;
-- kategori tetap di-scan penuh oleh query publik, tidak butuh index tambahan.
