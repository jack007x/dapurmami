import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // ponytail: cacheComponents off — kalau aktif, tiap halaman admin yang baca
  // cookie Supabase butuh `await connection()` + Suspense. Terlalu rapuh untuk
  // toko kecil. Aktifkan lagi saat butuh PPR penuh.
  cacheComponents: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
