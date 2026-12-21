import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bilgi Platformu",
    template: "%s | Bilgi Platformu",
  },
  description:
    "Web, SEO ve yazılım üzerine kısa ve net bilgi makaleleri, sıkça sorulan sorular ve terim sözlüğü.",
  openGraph: {
    siteName: "Bilgi Platformu",
    locale: "tr_TR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="border-b">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold">
              Bilgi Platformu
            </Link>
            <nav aria-label="Ana menü" className="flex gap-4 text-sm">
              <Link href="/" className="hover:underline">
                Ana Sayfa
              </Link>
              <Link href="/sozluk" className="hover:underline">
                Sözlük
              </Link>
            </nav>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t">
          <div className="mx-auto max-w-3xl px-4 py-6 text-sm text-gray-600">
            © {new Date().getFullYear()} Bilgi Platformu
          </div>
        </footer>
      </body>
    </html>
  );
}