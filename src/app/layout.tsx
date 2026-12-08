import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anne & Bebek | Yeni Nesil Takip ve Sağlık Asistanı",
  description:
    "Yenidoğan beslenme, uyku, bez, aşı takvimi ve lohusalık süreci için anne-bebek takip uygulaması.",
  manifest: "/anne-ve-bebek-app/manifest.json",
  icons: {
    icon: "/anne-ve-bebek-app/icon-192.png",
    apple: "/anne-ve-bebek-app/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Anne & Bebek",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <div className="mx-auto min-h-screen max-w-md bg-brand-cream dark:bg-stone-950 shadow-xl relative pb-24">
          {children}
        </div>
      </body>
    </html>
  );
}
