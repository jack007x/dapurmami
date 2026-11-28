import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileBar } from "@/components/admin/admin-mobile-bar";
import { getAdminUser } from "@/actions/auth";

/**
 * Layout admin. Bila belum login → render children polos (halaman login).
 * Bila sudah login → tampilkan sidebar + konten. Proteksi sesungguhnya ada di
 * middleware (redirect) dan RLS (data).
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser();

  if (!admin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar desktop */}
      <div className="hidden w-60 shrink-0 md:block">
        <div className="sticky top-0 h-screen">
          <AdminNav name={admin.name} />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Bar mobile */}
        <div className="md:hidden">
          <AdminMobileBar name={admin.name} />
        </div>
        <main className="flex-1 bg-background/40 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
