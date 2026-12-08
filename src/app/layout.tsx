import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Anne & Bebek | Yeni Nesil Takip ve Lohusalık Asistanı",
  description: "Bebeğinizin gelişimi ve doğum sonrası anne sağlığı için güvenli takip platformu.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FFFDF9",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className={`${jakarta.className} min-h-screen bg-brand-cream`}>
        <div className="mx-auto min-h-screen max-w-md bg-brand-cream shadow-soft sm:my-6 sm:min-h-[840px] sm:rounded-4xl sm:border sm:border-brand-beige overflow-hidden relative pb-24">
          {children}
        </div>
      </body>
    </html>
  );
}
