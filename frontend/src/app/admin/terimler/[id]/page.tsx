"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import TerimFormu from "@/components/admin/TerimFormu";

export default function TerimDuzenlePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const gecerli = Number.isInteger(id) && id > 0;

  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <Link href="/admin/terimler" className="hover:underline">
          Terimler
        </Link>
        {" / "}
        <span className="text-slate-800">Terimi düzenle</span>
      </nav>

      <h1 className="mt-5 border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        Terimi düzenle
      </h1>

      <div className="mt-6">
        {gecerli ? (
          <TerimFormu key={id} id={id} />
        ) : (
          <p role="alert" className="text-sm text-red-700">
            Geçersiz terim adresi.
          </p>
        )}
      </div>
    </main>
  );
}