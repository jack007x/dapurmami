-- 0005_fix_variant_pricing.sql
-- Bug: RPC menghitung harga dasar saja, price_delta varian diabaikan.
-- Akibat: order_items.unit_price < harga yang dilihat pembeli.
-- Fix: harga = price + price_delta(varian valid); varian tak dikenal ditolak.

create or replace function public.create_order_with_items(
  p_customer_name  text,
  p_customer_phone text,
  p_address        text,
  p_notes          text,
  p_pickup_method  text,
  p_items          jsonb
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
  v_delta    integer;
  v_subtotal integer;
  v_variant  text;
  v_exists   boolean;
  v_prod     record;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang kosong';
  end if;

  -- anti-spam / anti-DoS: batasi ukuran pesanan
  if jsonb_array_length(p_items) > 50 then
    raise exception 'Terlalu banyak item dalam satu pesanan';
  end if;

  if p_pickup_method not in ('delivery','pickup') then
    raise exception 'Metode pengambilan tidak valid';
  end if;

  if p_pickup_method = 'delivery' and coalesce(btrim(p_address),'') = '' then
    raise exception 'Alamat wajib diisi untuk pengiriman';
  end if;

  loop
    v_code := 'DM-' || upper(substr(md5(random()::text), 1, 6));
    select exists(select 1 from orders where order_code = v_code) into v_exists;
    exit when not v_exists;
  end loop;

  insert into orders (order_code, customer_name, customer_phone, address, notes, pickup_method, total_amount)
  values (v_code, p_customer_name, p_customer_phone, nullif(btrim(p_address),''),
          nullif(btrim(p_notes),''), p_pickup_method, 0)
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant := nullif(btrim(coalesce(v_item->>'variant','')), '');

    -- qty harus angka bulat positif
    if v_item->>'quantity' is null or (v_item->>'quantity')::text !~ '^[0-9]+$'
       or (v_item->>'quantity')::int < 1 or (v_item->>'quantity')::int > 50 then
      raise exception 'Jumlah tidak valid';
    end if;

    select * into v_prod
      from products
     where id = (v_item->>'product_id')::uuid
       and is_active;

    if v_prod is null then
      raise exception 'Produk tidak ditemukan atau tidak tersedia';
    end if;

    -- harga = dasar + delta varian yang valid
    v_price := v_prod.price;
    if v_variant is not null then
      select (v->>'price_delta')::integer into v_delta
        from jsonb_array_elements(v_prod.variants) v
       where v->>'name' = v_variant
       limit 1;

      if not found then
        raise exception 'Varian "%" tidak tersedia untuk produk ini', v_variant;
      end if;

      v_price := v_price + coalesce(v_delta, 0);
    end if;

    if v_price < 0 then
      raise exception 'Harga tidak valid';
    end if;

    v_subtotal := v_price * (v_item->>'quantity')::int;
    v_total    := v_total + v_subtotal;

    insert into order_items (order_id, product_id, product_name, variant, quantity, unit_price, subtotal)
    values (v_order_id, v_prod.id, v_prod.name, v_variant,
            (v_item->>'quantity')::int, v_price, v_subtotal);
  end loop;

  update orders set total_amount = v_total where id = v_order_id;
  return query select v_order_id, v_code, v_total;
end;
$$;

grant execute on function public.create_order_with_items(text,text,text,text,text,jsonb)
  to anon, authenticated;
