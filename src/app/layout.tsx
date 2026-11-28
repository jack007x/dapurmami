import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/cart/cart-provider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "Dapur Mami";

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — Brownies Kukus & Panggang Fresh`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Dapur Mami menjual brownies kukus & panggang dibuat fresh sesuai pesanan. Pesan sekarang, manis legit di setiap gigitan.",
  keywords: ["brownies", "brownies kukus", "brownies panggang", "dapur mami", "kue", "dessert"],
  openGraph: {
    type: "website",
    title: `${SITE_NAME} — Brownies Kukus & Panggang Fresh`,
    description: "Brownies dibuat fresh sesuai pesanan. Pesan mudah lewat WhatsApp.",
    siteName: SITE_NAME,
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <CartProvider>
          {children}
          <Toaster position="top-center" richColors />
        </CartProvider>
      </body>
    </html>
  );
}
