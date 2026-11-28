import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f5ede3] via-[#fdf8f3] to-[#f3e7d8] px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
