-- 0003_seed.sql — data awal Dapur Mami

insert into public.categories (name, slug, sort_order) values
  ('Brownies Kukus', 'brownies-kukus', 1),
  ('Brownies Panggang', 'brownies-panggang', 2),
  ('Brownies Kekinian', 'brownies-kekinian', 3),
  ('Minuman', 'minuman', 4)
on conflict (slug) do nothing;

-- Foto contoh pakai Unsplash (nanti diganti admin lewat dashboard)
insert into public.products (name, slug, description, price, category_id, image_url, variants, is_featured, sort_order) values
  ('Brownies Kukus Original',
   'brownies-kukus-original',
   'Brownies kukus klasik dengan tekstur lembut dan legit, favorit keluarga. Dibuat fresh setiap hari.',
   45000,
   (select id from public.categories where slug='brownies-kukus'),
   'https://images.unsplash.com/photo-1606313564722-487f4b0b4c78?w=800&q=80',
   '[{"name":"Original","price_delta":0},{"name":"Keju","price_delta":5000},{"name":"Almond","price_delta":5000}]',
   true, 1),

  ('Brownies Panggang Nutella',
   'brownies-panggang-nutella',
   'Brownies panggang dengan topping Nutella melimpah dan hazelnut. Manis gurih di setiap gigitan.',
   60000,
   (select id from public.categories where slug='brownies-panggang'),
   'https://images.unsplash.com/photo-1575379890341-2ecd676fc1a4?w=800&q=80',
   '[{"name":"Original","price_delta":0},{"name":"Tambahan Keju","price_delta":7000}]',
   true, 2),

  ('Brownies Kekinian Matcha',
   'brownies-kekinian-matcha',
   'Brownies kukus rasa matcha premium dengan lelehan white chocolate. Cita rasa Jepang yang halus.',
   55000,
   (select id from public.categories where slug='brownies-kekinian'),
   'https://images.unsplash.com/photo-1587668178277-295257f07a0e?w=800&q=80',
   '[{"name":"Original","price_delta":0}]',
   false, 3),

  ('Brownies Cheese Lava',
   'brownies-cheese-lava',
   'Brownies kukus dengan isian cream cheese yang meleleh. Lezat saat dimakan hangat.',
   55000,
   (select id from public.categories where slug='brownies-kukus'),
   'https://images.unsplash.com/photo-1619984793262-57b7a6c94873?w=800&q=80',
   '[{"name":"Original","price_delta":0},{"name":"Extra Cheese","price_delta":8000}]',
   true, 4),

  ('Brownies Red Velvet',
   'brownies-red-velvet',
   'Brownies kukus red velvet dengan cream cheese frosting. Cantik dan menggoda.',
   58000,
   (select id from public.categories where slug='brownies-kekinian'),
   'https://images.unsplash.com/photo-1542843137-8791a990a814?w=800&q=80',
   '[{"name":"Original","price_delta":0}]',
   false, 5)
on conflict (slug) do nothing;
