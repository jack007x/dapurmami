"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart, itemKey } from "@/components/cart/cart-provider";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/validations";
import { formatRupiah } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { createOrder } from "@/actions/orders";

export function CheckoutForm() {
  const router = useRouter();
  const { items, total, clear, hydrated } = useCart();
  const [isPending, startTransition] = useTransition();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      pickup_method: "pickup",
      address: "",
      notes: "",
    },
  });

  const pickup = useWatch({ control: form.control, name: "pickup_method" });

  function onSubmit(data: CheckoutFormValues) {
    if (items.length === 0) {
      toast.error("Keranjang masih kosong.");
      return;
    }

    const payload = {
      ...data,
      items: items.map((i) => ({
        product_id: i.product_id,
        variant: i.variant,
        quantity: i.qty,
      })),
    };

    startTransition(async () => {
      const fd = new FormData();
      fd.set("customer_name", payload.customer_name);
      fd.set("customer_phone", payload.customer_phone);
      fd.set("pickup_method", payload.pickup_method);
      fd.set("address", payload.address ?? "");
      fd.set("notes", payload.notes ?? "");
      fd.set("items", JSON.stringify(payload.items));

      const res = await createOrder(fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      // Bangun template WhatsApp di klien dari cart yang masih di memori,
      // buka WA, lalu tampilkan halaman sukses.
      const waUrl = buildWhatsAppUrl({
        orderCode: res.orderCode,
        customerName: payload.customer_name,
        customerPhone: payload.customer_phone,
        pickupMethod: payload.pickup_method,
        address: payload.address,
        notes: payload.notes,
        items: items.map((i) => ({
          name: i.name,
          variant: i.variant,
          quantity: i.qty,
          unit_price: i.unit_price,
          subtotal: i.unit_price * i.qty,
        })),
        total,
      });

      clear();
      window.open(waUrl, "_blank", "noopener,noreferrer");
      router.push(`/checkout/sukses?order=${encodeURIComponent(res.orderCode)}`);
    });
  }

  if (hydrated && items.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <ShoppingBag className="size-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Keranjangmu masih kosong.</p>
          <Button asChild>
            <Link href="/katalog">Lihat katalog</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Pemesan</CardTitle>
          <CardDescription>Kami akan menghubungi kamu via WhatsApp.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer_name">Nama</Label>
            <Input id="customer_name" placeholder="Nama kamu" {...form.register("customer_name")} />
            {form.formState.errors.customer_name && (
              <p className="text-xs text-destructive">{form.formState.errors.customer_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer_phone">No. WhatsApp</Label>
            <Input id="customer_phone" placeholder="0812xxxxxxx" inputMode="tel" {...form.register("customer_phone")} />
            {form.formState.errors.customer_phone && (
              <p className="text-xs text-destructive">{form.formState.errors.customer_phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Metode</Label>
            <Select value={pickup} onValueChange={(v) => form.setValue("pickup_method", v as "delivery" | "pickup")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Pilih metode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pickup">Ambil sendiri</SelectItem>
                <SelectItem value="delivery">Diantar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {pickup === "delivery" && (
            <div className="space-y-2">
              <Label htmlFor="address">Alamat pengiriman</Label>
              <Textarea id="address" rows={3} placeholder="Alamat lengkap" {...form.register("address")} />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Catatan (opsional)</Label>
            <Textarea id="notes" rows={2} placeholder="Contoh: tanpa kacang" {...form.register("notes")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan Pesanan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((i) => (
            <div key={itemKey(i)} className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {i.name}
                {i.variant && ` (${i.variant})`} × {i.qty}
              </span>
              <span>{formatRupiah(i.unit_price * i.qty)}</span>
            </div>
          ))}
          <div className="mt-3 flex justify-between border-t pt-3 font-bold text-primary">
            <span>Total</span>
            <span>{formatRupiah(total)}</span>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Memproses…" : "Pesan via WhatsApp"}
      </Button>
    </form>
  );
}
