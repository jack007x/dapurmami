"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/produk", label: "Produk", icon: Package },
  { href: "/admin/pesanan", label: "Pesanan", icon: ShoppingBag },
];

/** Bar navigasi horizontal untuk layar kecil. */
export function AdminMobileBar({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-border bg-sidebar">
      <div className="flex h-14 items-center justify-between px-4">
        <span className="font-bold text-primary">Dapur Mami</span>
        <span className="truncate text-xs text-muted-foreground">Hai, {name}</span>
      </div>
      <nav className="flex">
        {NAV.map((item) => {
          const active =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 border-b-2 py-2 text-xs font-medium transition-colors",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
