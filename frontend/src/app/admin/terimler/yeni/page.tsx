"use client";

import Link from "next/link";
import TerimFormu from "@/components/admin/TerimFormu";

export default function YeniTerimPage() {
  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <Link href="/admin/terimler" className="hover:underline">
          Terimler
        </Link>
        {" / "}
        <span className="text-slate-800">Yeni terim</span>
      </nav>

      <h1 className="mt-5 border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        Yeni terim
      </h1>

      <div className="mt-6">
        <TerimFormu />
      </div>
    </main>
  );
}