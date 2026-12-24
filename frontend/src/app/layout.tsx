import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import Logo from "@/components/Logo";
import NavLinkleri from "@/components/NavLinkleri";
import AdminButonu from "@/components/AdminButonu";
import AramaKutusu from "@/components/AramaKutusu";
import UstArama from "@/components/UstArama";
import { SITE_ACIKLAMA, SITE_ADI, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

const OG_GORSEL = `${SITE_URL}/og-image.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_ADI,
    template: `%s | ${SITE_ADI}`,
  },
  description: SITE_ACIKLAMA,
  openGraph: {
    siteName: SITE_ADI,
    locale: "tr_TR",
    type: "website",
    images: [{ url: OG_GORSEL, width: 1200, height: 630, alt: SITE_ADI }],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_GORSEL],
  },
  verification: {
    google: "pXESAAJjmiRNg_LuThcM7XRlk_EZt0H5LAnYBywFSfo",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organizasyon = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_ADI,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.svg`,
    description: SITE_ACIKLAMA,
  };

  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizasyon).replace(/</g, "\\u003c"),
          }}
        />

        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2"
        >
          İçeriğe geç
        </a>

        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
              <Logo />
              <span>{SITE_ADI}</span>
            </Link>

            <nav aria-label="Ana menü" className="ml-4 hidden lg:block">
              <NavLinkleri />
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <UstArama className="hidden w-64 md:block" />

              <details className="relative lg:hidden">
                <summary
                  aria-label="Menüyü aç"
                  className="cursor-pointer list-none rounded-lg border border-slate-300 p-2 text-slate-700"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                  </svg>
                </summary>
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                  <AramaKutusu id="arama-mobil" className="mb-3 md:hidden" />
                  <NavLinkleri dikey />
                </div>
              </details>

              <AdminButonu />
            </div>
          </div>
        </header>

        <div id="icerik" className="flex-1">
          {children}
        </div>

        <footer className="border-t border-slate-200 bg-white">
          <div className="flex flex-col gap-3 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              © {new Date().getFullYear()} {SITE_ADI}
            </p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              <li>
                <Link href="/hakkimizda" className="hover:underline">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link href="/hakkimizda#iletisim" className="hover:underline">
                  İletişim
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" className="hover:underline">
                  Site haritası
                </a>
              </li>
              <li>
                <a href="/llms.txt" className="hover:underline">
                  llms.txt
                </a>
              </li>
              <li>
                <Link href="/admin/giris" className="hover:underline">
                  Admin girişi
                </Link>
              </li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}