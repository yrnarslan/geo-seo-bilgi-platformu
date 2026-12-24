"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type YazarDetay = {
  id: number;
  profilAdi: string;
  slug: string;
  biyografi: string | null;
  profilFotografi: string | null;
  sosyalMedya: string | null;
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
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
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
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${ALAN} resize-none overflow-hidden`}
    />
  );
}

export default function YazarFormu({ id }: { id?: string }) {
  const router = useRouter();
  const duzenleme = id !== undefined;

  const [yukleniyor, setYukleniyor] = useState(duzenleme);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const [profilAdi, setProfilAdi] = useState("");
  const [slug, setSlug] = useState("");
  const [biyografi, setBiyografi] = useState("");
  const [profilFotografi, setProfilFotografi] = useState("");
  const [sosyalMedya, setSosyalMedya] = useState("");

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }
    if (!duzenleme) return;

    adminFetch<YazarDetay>(`/api/admin/yazarlar/${id}`)
      .then((yazar) => {
        setProfilAdi(yazar.profilAdi);
        setSlug(yazar.slug);
        setBiyografi(yazar.biyografi ?? "");
        setProfilFotografi(yazar.profilFotografi ?? "");
        setSosyalMedya(yazar.sosyalMedya ?? "");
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
      profilAdi: profilAdi.trim(),
      slug: slug.trim() || null,
      biyografi: biyografi.trim() || null,
      profilFotografi: profilFotografi.trim() || null,
      sosyalMedya: sosyalMedya.trim() || null,
    };

    try {
      await adminFetch<unknown>(
        duzenleme ? `/api/admin/yazarlar/${id}` : "/api/admin/yazarlar",
        {
          method: duzenleme ? "PUT" : "POST",
          body: JSON.stringify(govde),
        }
      );
      router.push("/admin/yazarlar");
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

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        {duzenleme ? "Yazarı düzenle" : "Yeni yazar"}
      </h1>

      {yukleniyor && !hata && (
        <p className="mt-6 text-slate-600">Yükleniyor...</p>
      )}

      {yukleniyor && hata && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {hata}
        </p>
      )}

      {!yukleniyor && (
        <form
          onSubmit={kaydet}
          className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label htmlFor="profil-adi" className={ETIKET}>
              Profil adı
              <Yildiz />
            </label>
            <input
              id="profil-adi"
              type="text"
              required
              aria-required="true"
              maxLength={150}
              value={profilAdi}
              onChange={(e) => setProfilAdi(e.target.value)}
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
                : "Boş bırakırsan profil adından otomatik üretilir."}
            </p>
          </div>

          <div>
            <label htmlFor="biyografi" className={ETIKET}>
              Biyografi
            </label>
            <div className="mt-1">
              <OtomatikAlan
                id="biyografi"
                value={biyografi}
                onChange={setBiyografi}
              />
            </div>
          </div>

          <div>
            <label htmlFor="profil-fotografi" className={ETIKET}>
              Profil fotoğrafı (URL)
            </label>
            <input
              id="profil-fotografi"
              type="text"
              maxLength={500}
              value={profilFotografi}
              onChange={(e) => setProfilFotografi(e.target.value)}
              className={`mt-1 ${ALAN}`}
            />
          </div>

          <div>
            <label htmlFor="sosyal-medya" className={ETIKET}>
              Sosyal medya
            </label>
            <input
              id="sosyal-medya"
              type="text"
              value={sosyalMedya}
              onChange={(e) => setSosyalMedya(e.target.value)}
              className={`mt-1 ${ALAN}`}
            />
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
            <Link href="/admin/yazarlar" className={BTN_IKINCIL}>
              Vazgeç
            </Link>
          </div>
        </form>
      )}
    </main>
  );
}