"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";
import { Upload, X, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { uploadProductImage, createProduct, updateProduct } from "@/actions/products";

type Variant = { name: string; price_delta: number };

export function ProductForm({
  categories,
  initial,
  productId,
}: {
  categories: { id: string; name: string }[];
  initial?: {
    name: string;
    description: string;
    price: number;
    category_id: string | null;
    image_url: string;
    variants: Variant[];
    is_active: boolean;
    is_featured: boolean;
  };
  productId?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial?.price ?? 0);
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [variants, setVariants] = useState<Variant[]>(initial?.variants ?? []);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);

  const fileRef = useRef<HTMLInputElement>(null);

  async function onUpload(file: File) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    const res = await uploadProductImage(fd);
    setUploading(false);
    if (!res.ok || !res.url) {
      toast.error(res.error ?? "Gagal unggah foto");
      return;
    }
    setImageUrl(res.url);
    toast.success("Foto terunggah.");
  }

  function addVariant() {
    setVariants((v) => [...v, { name: "", price_delta: 0 }]);
  }

  function updateVariant(idx: number, patch: Partial<Variant>) {
    setVariants((v) => v.map((x, i) => (i === idx ? { ...x, ...patch } : x)));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Nama wajib diisi.");
    if (price <= 0) return toast.error("Harga harus lebih dari 0.");

    const fd = new FormData();
    fd.set("name", name);
    fd.set("description", description);
    fd.set("price", String(price));
    fd.set("category_id", categoryId);
    fd.set("image_url", imageUrl);
    fd.set("variants", JSON.stringify(variants.filter((v) => v.name.trim())));
    fd.set("is_active", isActive ? "true" : "false");
    fd.set("is_featured", isFeatured ? "true" : "false");

    start(async () => {
      const res = productId
        ? await updateProduct(productId, fd)
        : await createProduct(fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(productId ? "Produk diperbarui." : "Produk ditambahkan.");
      router.push("/admin/produk");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader><CardTitle>Info Produk</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nama</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Brownies Kukus Original" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Deskripsi</Label>
            <Textarea id="desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi singkat produk…" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Harga (Rp)</Label>
              <Input id="price" type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Foto */}
      <Card>
        <CardHeader><CardTitle>Foto Produk</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
              {imageUrl ? (
                <>
                  <Image src={imageUrl} alt="Preview" fill sizes="128px" className="object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    aria-label="Hapus foto"
                    className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                </>
              ) : (
                <div className="flex h-full items-center justify-center text-3xl">🍰</div>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <Input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
              />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <><Loader2 className="animate-spin" /> Mengunggah…</> : <><Upload /> Pilih Foto</>}
              </Button>
              <p className="text-xs text-muted-foreground">JPG/PNG/WebP, maks 5 MB.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Varian */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Varian (opsional)</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addVariant}>
            <Plus /> Tambah
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {variants.length === 0 && (
            <p className="text-sm text-muted-foreground">Belum ada varian.</p>
          )}
          {variants.map((v, idx) => (
            <div key={idx} className="flex gap-2">
              <Input placeholder="Nama varian" value={v.name} onChange={(e) => updateVariant(idx, { name: e.target.value })} />
              <Input type="number" min={0} placeholder="Tambahan harga" value={v.price_delta} onChange={(e) => updateVariant(idx, { price_delta: Number(e.target.value) })} className="max-w-40" />
              <Button type="button" variant="ghost" size="icon" aria-label="Hapus varian" onClick={() => setVariants((x) => x.filter((_, i) => i !== idx))}>
                <Trash2 />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Status */}
      <Card>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between">
            <span className="font-medium">Aktif (tampil di katalog)</span>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </label>
          <label className="flex items-center justify-between">
            <span className="font-medium">Tampilkan sebagai Favorit</span>
            <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
          </label>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <><Loader2 className="animate-spin" /> Menyimpan…</> : productId ? "Simpan Perubahan" : "Tambah Produk"}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={() => router.back()}>
          Batal
        </Button>
      </div>
    </form>
  );
}
