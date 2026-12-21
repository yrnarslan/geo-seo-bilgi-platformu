import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sayfa bulunamadı",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-gray-900">
        Aradığın sayfa bulunamadı
      </h1>
      <p className="mt-4 text-gray-700">
        Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
        >
          Ana sayfaya dön
        </Link>
      </div>
    </div>
  );
}