"use client";

import MakaleFormu from "@/components/admin/MakaleFormu";

export default function YeniMakalePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Yeni makale</h1>
      <MakaleFormu />
    </main>
  );
}