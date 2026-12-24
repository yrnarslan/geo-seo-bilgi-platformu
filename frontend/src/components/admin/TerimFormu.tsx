"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type Secenek = { id: number; ad: string };

type Secenekler = {
  yazarlar: Secenek[];
  konular: Secenek[];
  etiketler: Secenek[];
  terimler: Secenek[];
};

type TerimKaydi = {
  id: number;
  ad: string;
  slug: string;
  kisaTanim: string;
  uzunTanim: string | null;
  seoBaslik: string | null;
  seoAciklama: string | null;
  konuIdleri: number[];
  makaleSayisi: number;
};

const BTN_ANA =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60";
const BTN_IKINCIL =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";
const ALAN =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";
const ETIKET_SINIFI = "block text-sm font-medium text-slate-800";
const YARDIM = "mt-1 text-xs text-slate-600";

function Yildiz() {
  return <span aria-hidden="true"> *</span>;
}

function OtomatikAlan({
  id,
  value,
  onChange,
  maxLength,
  zorunlu,
}: {
  id: string;
  value: string;
  onChange: (deger: string) => void;
  maxLength?: number;
  zorunlu?: boolean;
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
      value={value}
      rows={1}
      maxLength={maxLength}
      aria-required={zorunlu ? "true" : undefined}
      onChange={(e) => onChange(e.target.value)}
      className={`${ALAN} resize-none overflow-hidden`}
    />
  );
}

export default function TerimFormu({ id }: { id?: number }) {
  const router = useRouter();
  const duzenleme = id !== undefined;

  const [ad, setAd] = useState("");
  const [slug, setSlug] = useState("");
  const [kisaTanim, setKisaTanim] = useState("");
  const [uzunTanim, setUzunTanim] = useState("");
  const [seoBaslik, setSeoBaslik] = useState("");
  const [seoAciklama, setSeoAciklama] = useState("");
  const [konular, setKonular] = useState<Secenek[]>([]);
  const [secilenKonular, setSecilenKonular] = useState<number[]>([]);

  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }

    Promise.all([
      adminFetch<Secenekler>("/api/admin/secenekler"),
      id !== undefined
        ? adminFetch<TerimKaydi>(`/api/admin/terimler/${id}`)
        : Promise.resolve(null),
    ])
      .then(([secenekler, terim]) => {
        setKonular(secenekler.konular);
        if (terim) {
          setAd(terim.ad);
          setSlug(terim.slug);
          setKisaTanim(terim.kisaTanim);
          setUzunTanim(terim.uzunTanim ?? "");
          setSeoBaslik(terim.seoBaslik ?? "");
          setSeoAciklama(terim.seoAciklama ?? "");
          setSecilenKonular(terim.konuIdleri);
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
  }, [id, router]);

  function konuDegistir(konuId: number) {
    setSecilenKonular((onceki) =>
      onceki.includes(konuId)
        ? onceki.filter((k) => k !== konuId)
        : [...onceki, konuId]
    );
  }

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!ad.trim()) {
      setHata("Ad zorunludur.");
      return;
    }
    if (!kisaTanim.trim()) {
      setHata("Kısa tanım zorunludur.");
      return;
    }

    setKaydediliyor(true);
    setHata(null);

    try {
      await adminFetch<TerimKaydi>(
        duzenleme ? `/api/admin/terimler/${id}` : "/api/admin/terimler",
        {
          method: duzenleme ? "PUT" : "POST",
          body: JSON.stringify({
            ad: ad.trim(),
            slug: slug.trim() || null,
            kisaTanim: kisaTanim.trim(),
            uzunTanim: uzunTanim.trim() || null,
            seoBaslik: seoBaslik.trim() || null,
            seoAciklama: seoAciklama.trim() || null,
            konuIdleri: secilenKonular,
          }),
        }
      );
      router.push("/admin/terimler");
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
          <Yildiz />
        </label>
        <input
          id="ad"
          type="text"
          value={ad}
          maxLength={150}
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
        <p className={YARDIM}>
          {duzenleme
            ? "Boş bırakırsan mevcut slug korunur."
            : "Boş bırakırsan addan otomatik üretilir."}
        </p>
      </div>

      <div className="mt-5">
        <label htmlFor="kisa-tanim" className={ETIKET_SINIFI}>
          Kısa tanım
          <Yildiz />
        </label>
        <OtomatikAlan
          id="kisa-tanim"
          value={kisaTanim}
          maxLength={500}
          zorunlu
          onChange={setKisaTanim}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="uzun-tanim" className={ETIKET_SINIFI}>
          Uzun tanım
        </label>
        <OtomatikAlan
          id="uzun-tanim"
          value={uzunTanim}
          onChange={setUzunTanim}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="seo-baslik" className={ETIKET_SINIFI}>
          SEO başlığı
        </label>
        <input
          id="seo-baslik"
          type="text"
          value={seoBaslik}
          maxLength={120}
          onChange={(e) => setSeoBaslik(e.target.value)}
          className={ALAN}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="seo-aciklama" className={ETIKET_SINIFI}>
          SEO açıklaması
        </label>
        <OtomatikAlan
          id="seo-aciklama"
          value={seoAciklama}
          maxLength={320}
          onChange={setSeoAciklama}
        />
      </div>

      <fieldset className="mt-5">
        <legend className={ETIKET_SINIFI}>Konular</legend>
        {konular.length === 0 ? (
          <p className={YARDIM}>Henüz konu yok.</p>
        ) : (
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {konular.map((k) => (
              <label
                key={k.id}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800"
              >
                <input
                  type="checkbox"
                  checked={secilenKonular.includes(k.id)}
                  onChange={() => konuDegistir(k.id)}
                />
                {k.ad}
              </label>
            ))}
          </div>
        )}
      </fieldset>

      {hata && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {hata}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button type="submit" disabled={kaydediliyor} className={BTN_ANA}>
          {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <Link href="/admin/terimler" className={BTN_IKINCIL}>
          İptal
        </Link>
      </div>
    </form>
  );
}