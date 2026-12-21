"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MakaleFormu, { detaydanForma } from "@/components/admin/MakaleFormu";
import type {
  AdminMakaleDetay,
  FormDegerleri,
} from "@/components/admin/MakaleFormu";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

export default function MakaleDuzenlePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const gecersiz = !Number.isInteger(id) || id < 1;

  const [ilk, setIlk] = useState<FormDegerleri | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    if (gecersiz) return;
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }
    adminFetch<AdminMakaleDetay>(`/api/admin/makaleler/${id}`)
      .then((d) => setIlk(detaydanForma(d)))
      .catch((err) => {
        if (err instanceof ApiHata && err.durum === 401) {
          cikisYap();
          router.replace("/admin/giris");
          return;
        }
        setHata(err instanceof ApiHata ? err.message : "Sunucuya ulaşılamadı.");
      });
  }, [id, gecersiz, router]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Makaleyi düzenle</h1>

      {(gecersiz || hata) && (
        <div className="mt-6">
          <p role="alert" className="text-sm text-red-700">
            {gecersiz ? "Geçersiz makale numarası." : hata}
          </p>
          <Link href="/admin" className="mt-3 inline-block text-blue-700 hover:underline">
            ← Makale listesine dön
          </Link>
        </div>
      )}

      {!gecersiz && !hata && !ilk && <p className="mt-6">Yükleniyor...</p>}

      {ilk && <MakaleFormu key={id} makaleId={id} ilk={ilk} />}
    </main>
  );
}