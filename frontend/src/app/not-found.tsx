import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sayfa bulunamadı",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:py-28">
      <h1 className="text-2xl font-bold sm:text-3xl">Sayfa bulunamadı</h1>
      <p className="mt-3 text-slate-700">
        Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-block rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Ana sayfaya dön
        </Link>
      </div>
    </div>
  );
}