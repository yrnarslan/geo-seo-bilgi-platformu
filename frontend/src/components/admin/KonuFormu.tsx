"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type Secenek = { id: number; ad: string };

type KonuDetay = {
  id: number;
  ustKonuId: number | null;
  ad: string;
  slug: string;
  aciklama: string | null;
  gorsel: string | null;
  seoBaslik: string | null;
  seoAciklama: string | null;
};

const BTN_ANA =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60";
const BTN_IKINCIL =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";
const ALAN =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";
const ETIKET = "block text-sm font-medium text-slate-800";

function Yildiz() {
  return <span aria-hidden="true"> *</span>;
}

function OtomatikAlan({
  id,
  value,
  onChange,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  maxLength: number;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      id={id}
      rows={1}
      maxLength={maxLength}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${ALAN} resize-none overflow-hidden`}
    />
  );
}

export default function KonuFormu({ id }: { id?: string }) {
  const router = useRouter();
  const duzenleme = id !== undefined;

  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [konular, setKonular] = useState<Secenek[]>([]);

  const [ustKonuId, setUstKonuId] = useState("");
  const [ad, setAd] = useState("");
  const [slug, setSlug] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [gorsel, setGorsel] = useState("");
  const [seoBaslik, setSeoBaslik] = useState("");
  const [seoAciklama, setSeoAciklama] = useState("");

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }

    Promise.all([
      adminFetch<{ konular: Secenek[] }>("/api/admin/secenekler"),
      duzenleme
        ? adminFetch<KonuDetay>(`/api/admin/konular/${id}`)
        : Promise.resolve(null),
    ])
      .then(([secenekler, konu]) => {
        setKonular(secenekler.konular);
        if (konu) {
          setUstKonuId(konu.ustKonuId ? String(konu.ustKonuId) : "");
          setAd(konu.ad);
          setSlug(konu.slug);
          setAciklama(konu.aciklama ?? "");
          setGorsel(konu.gorsel ?? "");
          setSeoBaslik(konu.seoBaslik ?? "");
          setSeoAciklama(konu.seoAciklama ?? "");
        }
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
  }, [id, duzenleme, router]);

  async function kaydet(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    setKaydediliyor(true);

    const govde = {
      ustKonuId: ustKonuId ? Number(ustKonuId) : null,
      ad: ad.trim(),
      slug: slug.trim() || null,
      aciklama: aciklama.trim() || null,
      gorsel: gorsel.trim() || null,
      seoBaslik: seoBaslik.trim() || null,
      seoAciklama: seoAciklama.trim() || null,
    };

    try {
      await adminFetch<unknown>(
        duzenleme ? `/api/admin/konular/${id}` : "/api/admin/konular",
        {
          method: duzenleme ? "PUT" : "POST",
          body: JSON.stringify(govde),
        }
      );
      router.push("/admin/konular");
    } catch (err) {
      if (err instanceof ApiHata && err.durum === 401) {
        cikisYap();
        router.replace("/admin/giris");
        return;
      }
      setHata(err instanceof ApiHata ? err.message : "Kaydedilemedi.");
      setKaydediliyor(false);
    }
  }

  const ustKonuSecenekleri = konular.filter((k) => String(k.id) !== id);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        {duzenleme ? "Konuyu düzenle" : "Yeni konu"}
      </h1>

      {yukleniyor && <p className="mt-6 text-slate-600">Yükleniyor...</p>}

      {!yukleniyor && (
        <form
          onSubmit={kaydet}
          className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label htmlFor="ad" className={ETIKET}>
              Ad
              <Yildiz />
            </label>
            <input
              id="ad"
              type="text"
              required
              aria-required="true"
              maxLength={150}
              value={ad}
              onChange={(e) => setAd(e.target.value)}
              className={`mt-1 ${ALAN}`}
            />
          </div>

          <div>
            <label htmlFor="slug" className={ETIKET}>
              Slug
            </label>
            <input
              id="slug"
              type="text"
              maxLength={200}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className={`mt-1 ${ALAN}`}
            />
            <p className="mt-1 text-xs text-slate-600">
              {duzenleme
                ? "Boş bırakırsan mevcut slug korunur."
                : "Boş bırakırsan addan otomatik üretilir."}
            </p>
          </div>

          <div>
            <label htmlFor="ust-konu" className={ETIKET}>
              Üst konu
            </label>
            <select
              id="ust-konu"
              value={ustKonuId}
              onChange={(e) => setUstKonuId(e.target.value)}
              className={`mt-1 ${ALAN}`}
            >
              <option value="">Yok (ana konu)</option>
              {ustKonuSecenekleri.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.ad}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="aciklama" className={ETIKET}>
              Açıklama
            </label>
            <div className="mt-1">
              <OtomatikAlan
                id="aciklama"
                value={aciklama}
                onChange={setAciklama}
                maxLength={1000}
              />
            </div>
          </div>

          <div>
            <label htmlFor="gorsel" className={ETIKET}>
              Görsel (URL)
            </label>
            <input
              id="gorsel"
              type="text"
              maxLength={500}
              value={gorsel}
              onChange={(e) => setGorsel(e.target.value)}
              className={`mt-1 ${ALAN}`}
            />
          </div>

          <div>
            <label htmlFor="seo-baslik" className={ETIKET}>
              SEO başlığı
            </label>
            <input
              id="seo-baslik"
              type="text"
              maxLength={120}
              value={seoBaslik}
              onChange={(e) => setSeoBaslik(e.target.value)}
              className={`mt-1 ${ALAN}`}
            />
          </div>

          <div>
            <label htmlFor="seo-aciklama" className={ETIKET}>
              SEO açıklaması
            </label>
            <div className="mt-1">
              <OtomatikAlan
                id="seo-aciklama"
                value={seoAciklama}
                onChange={setSeoAciklama}
                maxLength={320}
              />
            </div>
          </div>

          {hata && (
            <p role="alert" className="text-sm text-red-700">
              {hata}
            </p>
          )}

          <div className="flex gap-3">
            <button type="submit" disabled={kaydediliyor} className={BTN_ANA}>
              {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
            </button>
            <Link href="/admin/konular" className={BTN_IKINCIL}>
              Vazgeç
            </Link>
          </div>
        </form>
      )}

      {!yukleniyor && !konular.length && hata && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {hata}
        </p>
      )}
    </main>
  );
}