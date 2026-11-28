import type { Metadata } from "next";
import { Heart, Clock, Truck, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Cerita di balik Dapur Mami — brownies dibuat fresh sesuai pesanan.",
};

export default function TentangPage() {
  const features = [
    { icon: Heart, title: "Dibuat dengan cinta", desc: "Setiap brownies dibuat dari resep keluarga dan bahan pilihan." },
    { icon: Clock, title: "Fresh setiap hari", desc: "Tidak ada stok lama. Semua dibuat setelah kamu memesan." },
    { icon: Truck, title: "Fleksibel", desc: "Ambil sendiri di dapur kami, atau minta diantar ke alamatmu." },
    { icon: Sparkles, title: "Bisa custom", desc: "Pilih varian favorit: original, keju, almond, matcha, dan lainnya." },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold text-primary md:text-4xl">Cerita Dapur Mami</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Dapur Mami berawal dari kecintaan pada brownies homemade yang legit dan
        lembut. Kami percaya brownies terbaik adalah yang dibuat fresh — bukan
        yang sudah menginap semalaman di etalase.
      </p>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Karena itu, setiap pesanan dibuat setelah diterima. Mulai dari adonan
        hingga matang, semuanya demi potongan brownies paling nikmat untukmu.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {features.map((f) => (
          <Card key={f.title}>
            <CardContent className="p-5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </div>
              <h2 className="mt-3 font-semibold text-primary">{f.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
