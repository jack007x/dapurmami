import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Selesaikan pesanan brownies kamu.",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold text-primary">Selesaikan Pesanan</h1>
      <p className="mt-1 text-muted-foreground">
        Isi data di bawah. Setelah itu kamu diarahkan ke WhatsApp untuk konfirmasi.
      </p>
      <div className="mt-8">
        <CheckoutForm />
      </div>
    </div>
  );
}
