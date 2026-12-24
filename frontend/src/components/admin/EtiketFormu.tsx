"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type EtiketKaydi = {
  id: number;
  ad: string;
  slug: string;
  makaleSayisi: number;
};

const BTN_ANA =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60";
const BTN_IKINCIL =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";
const ALAN =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";
const ETIKET_SINIFI = "block text-sm font-medium text-slate-800";

export default function EtiketFormu({ id }: { id?: number }) {
  const router = useRouter();
  const duzenleme = id !== undefined;

  const [ad, setAd] = useState("");
  const [slug, setSlug] = useState("");
  const [yukleniyor, setYukleniyor] = useState(duzenleme);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    if (id === undefined) return;
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }

    adminFetch<EtiketKaydi>(`/api/admin/etiketler/${id}`)
      .then((veri) => {
        setAd(veri.ad);
        setSlug(veri.slug);
        setYukleniyor(false);
      })
      .catch((err) => {
        if (err instanceof ApiHata && err.durum === 401) {
          cikisYap();
          router.replace("/admin/giris");
          return;
        }
        setHata(
          err instanceof ApiHata ? err.message : "Sunucuya ulaşılamadı."
        );
        setYukleniyor(false);
      });
  }, [id, router]);

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!ad.trim()) {
      setHata("Ad zorunludur.");
      return;
    }

    setKaydediliyor(true);
    setHata(null);

    try {
      await adminFetch<EtiketKaydi>(
        duzenleme ? `/api/admin/etiketler/${id}` : "/api/admin/etiketler",
        {
          method: duzenleme ? "PUT" : "POST",
          body: JSON.stringify({
            ad: ad.trim(),
            slug: slug.trim() || null,
          }),
        }
      );
      router.push("/admin/etiketler");
    } catch (err) {
      if (err instanceof ApiHata && err.durum === 401) {
        cikisYap();
        router.replace("/admin/giris");
        return;
      }
      setHata(err instanceof ApiHata ? err.message : "Kaydedilemedi.");
    } finally {
      setKaydediliyor(false);
    }
  }

  if (yukleniyor) {
    return <p className="text-slate-600">Yükleniyor...</p>;
  }

  return (
    <form
      onSubmit={gonder}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label htmlFor="ad" className={ETIKET_SINIFI}>
          Ad
          <span aria-hidden="true"> *</span>
        </label>
        <input
          id="ad"
          type="text"
          value={ad}
          maxLength={100}
          aria-required="true"
          onChange={(e) => setAd(e.target.value)}
          className={ALAN}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="slug" className={ETIKET_SINIFI}>
          Slug
        </label>
        <input
          id="slug"
          type="text"
          value={slug}
          maxLength={200}
          onChange={(e) => setSlug(e.target.value)}
          className={ALAN}
        />
        <p className="mt-1 text-xs text-slate-600">
          {duzenleme
            ? "Boş bırakırsan mevcut slug korunur."
            : "Boş bırakırsan addan otomatik üretilir."}
        </p>
      </div>

      {hata && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {hata}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button type="submit" disabled={kaydediliyor} className={BTN_ANA}>
          {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <Link href="/admin/etiketler" className={BTN_IKINCIL}>
          İptal
        </Link>
      </div>
    </form>
  );
}