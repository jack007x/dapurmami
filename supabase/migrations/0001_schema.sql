-- 0001_schema.sql — Dapur Mami
-- Made-to-order brownies: tanpa kolom stok.

create extension if not exists "uuid-ossp";

-- 1 admin = 1 user auth. Tabel ini menandai user mana yang boleh kelola toko.
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name    text,
  created_at timestamptz not null default now()
);

create table public.categories (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  slug       text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  description text,
  price       integer not null check (price >= 0),   -- rupiah, integer
  category_id uuid references public.categories(id) on delete set null,
  image_url   text,
  variants    jsonb not null default '[]',           -- [{"name":"Original","price_delta":0}]
  is_active   boolean not null default true,
  is_featured boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);
create index products_active_idx   on public.products(is_active);

create table public.orders (
  id             uuid primary key default uuid_generate_v4(),
  order_code     text not null unique,               -- DM-XXXXXX
  customer_name  text not null,
  customer_phone text not null,
  address        text,
  notes          text,
  pickup_method  text not null default 'pickup' check (pickup_method in ('delivery','pickup')),
  total_amount   integer not null check (total_amount >= 0),
  status         text not null default 'pending'
                 check (status in ('pending','confirmed','baking','done','cancelled')),
  created_at     timestamptz not null default now()
);
create index orders_status_idx  on public.orders(status);
create index orders_created_idx on public.orders(created_at desc);

create table public.order_items (
  id         uuid primary key default uuid_generate_v4(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,                        -- snapshot nama saat order
  variant    text,
  quantity   integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),  -- snapshot harga
  subtotal   integer not null check (subtotal >= 0)
);
create index order_items_order_idx on public.order_items(order_id);

-- trigger updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- RPC checkout: hitung total DI SERVER dari harga DB (anti manipulasi harga klien)
create or replace function public.create_order_with_items(
  p_customer_name  text,
  p_customer_phone text,
  p_address        text,
  p_notes          text,
  p_pickup_method  text,
  p_items          jsonb                            -- [{"product_id":"...","variant":"Keju","quantity":2}]
)
returns table (order_id uuid, order_code text, total_amount integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_code     text;
  v_total    integer := 0;
  v_item     jsonb;
  v_price    integer;
  v_subtotal integer;
  v_name     text;
  v_exists   boolean;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang kosong';
  end if;

  loop
    v_code := 'DM-' || upper(substr(md5(random()::text), 1, 6));
    select exists(select 1 from orders where order_code = v_code) into v_exists;
    exit when not v_exists;
  end loop;

  insert into orders (order_code, customer_name, customer_phone, address, notes, pickup_method, total_amount)
  values (v_code, p_customer_name, p_customer_phone, nullif(p_address,''), nullif(p_notes,''), p_pickup_method, 0)
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select price, name into v_price, v_name
      from products
     where id = (v_item->>'product_id')::uuid
       and is_active;

    if v_price is null then
      raise exception 'Produk tidak ditemukan atau tidak tersedia';
    end if;

    v_subtotal := v_price * (v_item->>'quantity')::int;
    v_total    := v_total + v_subtotal;

    insert into order_items (order_id, product_id, product_name, variant, quantity, unit_price, subtotal)
    values (v_order_id, (v_item->>'product_id')::uuid, v_name,
            nullif(v_item->>'variant',''), (v_item->>'quantity')::int, v_price, v_subtotal);
  end loop;

  update orders set total_amount = v_total where id = v_order_id;
  return query select v_order_id, v_code, v_total;
end;
$$;

grant execute on function public.create_order_with_items(text,text,text,text,text,jsonb) to anon, authenticated;
