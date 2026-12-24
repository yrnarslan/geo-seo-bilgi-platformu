"use client";

import Link from "next/link";
import EtiketFormu from "@/components/admin/EtiketFormu";

export default function YeniEtiketPage() {
  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <Link href="/admin/etiketler" className="hover:underline">
          Etiketler
        </Link>
        {" / "}
        <span className="text-slate-800">Yeni etiket</span>
      </nav>

      <h1 className="mt-5 border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        Yeni etiket
      </h1>

      <div className="mt-6">
        <EtiketFormu />
      </div>
    </main>
  );
}