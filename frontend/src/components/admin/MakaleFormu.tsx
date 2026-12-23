"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type Secenek = { id: number; ad: string };

type Secenekler = {
  yazarlar: Secenek[];
  konular: Secenek[];
  etiketler: Secenek[];
  terimler: Secenek[];
};

export type SssSatiri = { soru: string; cevap: string };

export type KodSatiri = {
  dil: string;
  baslik: string;
  aciklama: string;
  kod: string;
};

export type FormDegerleri = {
  yazarId: number;
  konuId: number;
  baslik: string;
  slug: string;
  ozet: string;
  icerik: string;
  durum: "taslak" | "yayinda";
  yayinTarihi: string;
  seoBaslik: string;
  seoAciklama: string;
  kapakGorseli: string;
  etiketIdleri: number[];
  terimIdleri: number[];
  sss: SssSatiri[];
  kodOrnekleri: KodSatiri[];
};

export type AdminMakaleDetay = {
  id: number;
  yazarId: number;
  konuId: number;
  baslik: string;
  slug: string;
  ozet: string;
  icerik: string;
  durum: string;
  yayinTarihi: string | null;
  guncellemeTarihi: string;
  seoBaslik: string | null;
  seoAciklama: string | null;
  kapakGorseli: string | null;
  etiketIdleri: number[];
  terimIdleri: number[];
  sss: { soru: string; cevap: string }[];
  kodOrnekleri: {
    dil: string;
    baslik: string | null;
    aciklama: string | null;
    kod: string;
  }[];
};

export const BOS_FORM: FormDegerleri = {
  yazarId: 0,
  konuId: 0,
  baslik: "",
  slug: "",
  ozet: "",
  icerik: "",
  durum: "taslak",
  yayinTarihi: "",
  seoBaslik: "",
  seoAciklama: "",
  kapakGorseli: "",
  etiketIdleri: [],
  terimIdleri: [],
  sss: [],
  kodOrnekleri: [],
};

export function detaydanForma(d: AdminMakaleDetay): FormDegerleri {
  return {
    yazarId: d.yazarId,
    konuId: d.konuId,
    baslik: d.baslik,
    slug: d.slug,
    ozet: d.ozet,
    icerik: d.icerik,
    durum: d.durum === "yayinda" ? "yayinda" : "taslak",
    yayinTarihi: d.yayinTarihi ? d.yayinTarihi.slice(0, 16) : "",
    seoBaslik: d.seoBaslik ?? "",
    seoAciklama: d.seoAciklama ?? "",
    kapakGorseli: d.kapakGorseli ?? "",
    etiketIdleri: d.etiketIdleri,
    terimIdleri: d.terimIdleri,
    sss: d.sss.map((s) => ({ soru: s.soru, cevap: s.cevap })),
    kodOrnekleri: d.kodOrnekleri.map((k) => ({
      dil: k.dil,
      baslik: k.baslik ?? "",
      aciklama: k.aciklama ?? "",
      kod: k.kod,
    })),
  };
}

// Baştaki/sondaki boşlukları siler, art arda gelen boşlukları teke indirir
// (satır sonları korunur).
function bosluk(metin: string): string {
  return metin.replace(/[ \t]+/g, " ").trim();
}

// Boşlukları temizler ve ilk harfi Türkçe kurala göre büyütür (i -> İ).
function duzelt(metin: string): string {
  const t = bosluk(metin);
  if (!t) return t;
  return t.charAt(0).toLocaleUpperCase("tr-TR") + t.slice(1);
}

const girdi =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600";
const etiketSinifi = "block text-sm font-medium text-slate-800";
const kutu =
  "mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
const altKutu = "mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4";
const ikincilDugme =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50";

function SecimListesi({
  baslik,
  secenekler,
  secili,
  onToggle,
}: {
  baslik: string;
  secenekler: Secenek[];
  secili: number[];
  onToggle: (id: number) => void;
}) {
  return (
    <fieldset className="mt-5">
      <legend className="text-sm font-medium text-slate-800">{baslik}</legend>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {secenekler.map((s) => (
          <label
            key={s.id}
            className="flex items-center gap-2 text-sm text-slate-700"
          >
            <input
              type="checkbox"
              checked={secili.includes(s.id)}
              onChange={() => onToggle(s.id)}
              className="h-4 w-4 accent-blue-700"
            />
            {s.ad}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function MakaleFormu({
  makaleId,
  ilk,
}: {
  makaleId?: number;
  ilk?: FormDegerleri;
}) {
  const router = useRouter();
  const [f, setF] = useState<FormDegerleri>(ilk ?? BOS_FORM);
  const [secenekler, setSecenekler] = useState<Secenekler | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }
    adminFetch<Secenekler>("/api/admin/secenekler")
      .then(setSecenekler)
      .catch((err) => {
        if (err instanceof ApiHata && err.durum === 401) {
          cikisYap();
          router.replace("/admin/giris");
          return;
        }
        setHata(
          err instanceof ApiHata
            ? `Seçenekler yüklenemedi: ${err.message}`
            : "Sunucuya ulaşılamadı."
        );
      });
  }, [router]);

  function ayarla<K extends keyof FormDegerleri>(
    anahtar: K,
    deger: FormDegerleri[K]
  ) {
    setF((o) => ({ ...o, [anahtar]: deger }));
  }

  function idSec(anahtar: "etiketIdleri" | "terimIdleri", id: number) {
    setF((o) => ({
      ...o,
      [anahtar]: o[anahtar].includes(id)
        ? o[anahtar].filter((x) => x !== id)
        : [...o[anahtar], id],
    }));
  }

  function sssDegistir(i: number, alan: keyof SssSatiri, deger: string) {
    setF((o) => ({
      ...o,
      sss: o.sss.map((s, j) => (j === i ? { ...s, [alan]: deger } : s)),
    }));
  }

  function kodDegistir(i: number, alan: keyof KodSatiri, deger: string) {
    setF((o) => ({
      ...o,
      kodOrnekleri: o.kodOrnekleri.map((k, j) =>
        j === i ? { ...k, [alan]: deger } : k
      ),
    }));
  }

  function hataGoster(mesaj: string) {
    setHata(mesaj);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHata(null);

    if (!f.yazarId) return hataGoster("Yazar seçilmelidir.");
    if (!f.konuId) return hataGoster("Konu seçilmelidir.");

    const sss = f.sss.filter((s) => s.soru.trim() || s.cevap.trim());
    if (sss.some((s) => !s.soru.trim() || !s.cevap.trim())) {
      return hataGoster("SSS satırlarında soru ve cevap birlikte doldurulmalı.");
    }

    const kodlar = f.kodOrnekleri.filter(
      (k) =>
        k.dil.trim() || k.baslik.trim() || k.aciklama.trim() || k.kod.trim()
    );
    if (kodlar.some((k) => !k.dil.trim() || !k.baslik.trim() || !k.kod.trim())) {
      return hataGoster("Kod örneklerinde dil, başlık ve kod zorunludur.");
    }

    const govde = {
      yazarId: f.yazarId,
      konuId: f.konuId,
      baslik: bosluk(f.baslik),
      slug: f.slug.trim() || null,
      ozet: duzelt(f.ozet),
      icerik: f.icerik,
      durum: f.durum,
      yayinTarihi: f.yayinTarihi || null,
      seoBaslik: bosluk(f.seoBaslik) || null,
      seoAciklama: duzelt(f.seoAciklama) || null,
      kapakGorseli: f.kapakGorseli.trim() || null,
      etiketIdleri: f.etiketIdleri,
      terimIdleri: f.terimIdleri,
      sss: sss.map((s) => ({ soru: duzelt(s.soru), cevap: duzelt(s.cevap) })),
      kodOrnekleri: kodlar.map((k) => ({
        dil: k.dil.trim(),
        baslik: bosluk(k.baslik),
        aciklama: duzelt(k.aciklama) || null,
        kod: k.kod,
      })),
    };

    setKaydediliyor(true);
    try {
      if (makaleId) {
        await adminFetch<unknown>(`/api/admin/makaleler/${makaleId}`, {
          method: "PUT",
          body: JSON.stringify(govde),
        });
      } else {
        await adminFetch<unknown>("/api/admin/makaleler", {
          method: "POST",
          body: JSON.stringify(govde),
        });
      }
      router.push("/admin");
    } catch (err) {
      if (err instanceof ApiHata && err.durum === 401) {
        cikisYap();
        router.replace("/admin/giris");
        return;
      }
      hataGoster(
        err instanceof ApiHata ? err.message : "Sunucuya ulaşılamadı."
      );
    } finally {
      setKaydediliyor(false);
    }
  }

  if (!secenekler) {
    return hata ? (
      <p role="alert" className="text-sm text-red-700">
        {hata}
      </p>
    ) : (
      <p className="text-slate-600">Yükleniyor...</p>
    );
  }

  return (
    <form onSubmit={gonder}>
      {hata && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {hata}
        </p>
      )}

      <section className={kutu.replace("mt-6", "mt-0")}>
        <h2 className="text-lg font-semibold">Temel bilgiler</h2>

        <div className="mt-4">
          <label htmlFor="baslik" className={etiketSinifi}>
            Başlık *
          </label>
          <input
            id="baslik"
            required
            maxLength={250}
            value={f.baslik}
            onChange={(e) => ayarla("baslik", e.target.value)}
            className={girdi}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="slug" className={etiketSinifi}>
            Adres
          </label>
          <input
            id="slug"
            maxLength={200}
            value={f.slug}
            onChange={(e) => ayarla("slug", e.target.value)}
            className={girdi}
          />
          <p className="mt-1 text-xs text-slate-500">
            Boş bırakırsan başlıktan üretilir.
          </p>
        </div>

        <div className="mt-4">
          <label htmlFor="ozet" className={etiketSinifi}>
            Özet *
          </label>
          <textarea
            id="ozet"
            required
            rows={3}
            maxLength={600}
            value={f.ozet}
            onChange={(e) => ayarla("ozet", e.target.value)}
            className={girdi}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="yazar" className={etiketSinifi}>
              Yazar *
            </label>
            <select
              id="yazar"
              value={f.yazarId}
              onChange={(e) => ayarla("yazarId", Number(e.target.value))}
              className={girdi}
            >
              <option value={0}>Seçiniz</option>
              {secenekler.yazarlar.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.ad}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="konu" className={etiketSinifi}>
              Konu *
            </label>
            <select
              id="konu"
              value={f.konuId}
              onChange={(e) => ayarla("konuId", Number(e.target.value))}
              className={girdi}
            >
              <option value={0}>Seçiniz</option>
              {secenekler.konular.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.ad}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="durum" className={etiketSinifi}>
              Durum
            </label>
            <select
              id="durum"
              value={f.durum}
              onChange={(e) =>
                ayarla("durum", e.target.value as "taslak" | "yayinda")
              }
              className={girdi}
            >
              <option value="taslak">Taslak</option>
              <option value="yayinda">Yayında</option>
            </select>
          </div>
          <div>
            <label htmlFor="yayinTarihi" className={etiketSinifi}>
              Yayın tarihi
            </label>
            <input
              id="yayinTarihi"
              type="datetime-local"
              value={f.yayinTarihi}
              onChange={(e) => ayarla("yayinTarihi", e.target.value)}
              className={girdi}
            />
            <p className="mt-1 text-xs text-slate-500">
              Boşsa ve durum Yayında ise şimdiki zaman atanır.
            </p>
          </div>
        </div>
      </section>

      <section className={kutu}>
        <h2 className="text-lg font-semibold">İçerik</h2>
        <label htmlFor="icerik" className={`${etiketSinifi} mt-4`}>
          Makale içeriği *
        </label>
        <textarea
          id="icerik"
          required
          rows={16}
          value={f.icerik}
          onChange={(e) => ayarla("icerik", e.target.value)}
          placeholder="Markdown ile yazabilirsiniz: ## Başlık, **kalın**, - liste"
          className={`${girdi} font-mono`}
        />
      </section>

      <section className={kutu}>
        <h2 className="text-lg font-semibold">SEO</h2>
        <div className="mt-4">
          <label htmlFor="seoBaslik" className={etiketSinifi}>
            SEO başlığı
          </label>
          <input
            id="seoBaslik"
            maxLength={120}
            value={f.seoBaslik}
            onChange={(e) => ayarla("seoBaslik", e.target.value)}
            className={girdi}
          />
        </div>
        <div className="mt-4">
          <label htmlFor="seoAciklama" className={etiketSinifi}>
            SEO açıklaması
          </label>
          <textarea
            id="seoAciklama"
            rows={2}
            maxLength={320}
            value={f.seoAciklama}
            onChange={(e) => ayarla("seoAciklama", e.target.value)}
            className={girdi}
          />
        </div>
        <div className="mt-4">
          <label htmlFor="kapak" className={etiketSinifi}>
            Kapak görseli
          </label>
          <input
            id="kapak"
            maxLength={500}
            value={f.kapakGorseli}
            onChange={(e) => ayarla("kapakGorseli", e.target.value)}
            placeholder="https://..."
            className={girdi}
          />
        </div>
      </section>

      <section className={kutu}>
        <h2 className="text-lg font-semibold">Etiketler ve terimler</h2>
        <SecimListesi
          baslik="Etiketler"
          secenekler={secenekler.etiketler}
          secili={f.etiketIdleri}
          onToggle={(id) => idSec("etiketIdleri", id)}
        />
        <SecimListesi
          baslik="Sözlük terimleri"
          secenekler={secenekler.terimler}
          secili={f.terimIdleri}
          onToggle={(id) => idSec("terimIdleri", id)}
        />
      </section>

      <section className={kutu}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Sıkça sorulan sorular</h2>
          <button
            type="button"
            onClick={() =>
              setF((o) => ({
                ...o,
                sss: [...o.sss, { soru: "", cevap: "" }],
              }))
            }
            className={ikincilDugme}
          >
            Soru ekle
          </button>
        </div>
        {f.sss.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">Henüz soru eklenmedi.</p>
        )}
        {f.sss.map((s, i) => (
          <div key={i} className={altKutu}>
            <label htmlFor={`soru-${i}`} className={etiketSinifi}>
              Soru {i + 1}
            </label>
            <input
              id={`soru-${i}`}
              value={s.soru}
              onChange={(e) => sssDegistir(i, "soru", e.target.value)}
              className={girdi}
            />
            <label htmlFor={`cevap-${i}`} className={`${etiketSinifi} mt-3`}>
              Cevap
            </label>
            <textarea
              id={`cevap-${i}`}
              rows={3}
              value={s.cevap}
              onChange={(e) => sssDegistir(i, "cevap", e.target.value)}
              className={girdi}
            />
            <button
              type="button"
              onClick={() =>
                setF((o) => ({ ...o, sss: o.sss.filter((_, j) => j !== i) }))
              }
              className="mt-2 text-sm font-medium text-red-700 hover:underline"
            >
              Bu soruyu sil
            </button>
          </div>
        ))}
      </section>

      <section className={kutu}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Kod örnekleri</h2>
          <button
            type="button"
            onClick={() =>
              setF((o) => ({
                ...o,
                kodOrnekleri: [
                  ...o.kodOrnekleri,
                  { dil: "", baslik: "", aciklama: "", kod: "" },
                ],
              }))
            }
            className={ikincilDugme}
          >
            Kod örneği ekle
          </button>
        </div>
        <datalist id="diller">
          <option value="tsx" />
          <option value="ts" />
          <option value="js" />
          <option value="csharp" />
          <option value="sql" />
          <option value="css" />
          <option value="html" />
          <option value="json" />
          <option value="bash" />
        </datalist>
        {f.kodOrnekleri.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">
            Henüz kod örneği eklenmedi.
          </p>
        )}
        {f.kodOrnekleri.map((k, i) => (
          <div key={i} className={altKutu}>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor={`dil-${i}`} className={etiketSinifi}>
                  Dil *
                </label>
                <input
                  id={`dil-${i}`}
                  list="diller"
                  value={k.dil}
                  onChange={(e) => kodDegistir(i, "dil", e.target.value)}
                  className={girdi}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`kbaslik-${i}`} className={etiketSinifi}>
                  Başlık *
                </label>
                <input
                  id={`kbaslik-${i}`}
                  value={k.baslik}
                  onChange={(e) => kodDegistir(i, "baslik", e.target.value)}
                  placeholder="Örn. page.tsx"
                  className={girdi}
                />
              </div>
            </div>
            <label htmlFor={`kacik-${i}`} className={`${etiketSinifi} mt-3`}>
              Açıklama
            </label>
            <input
              id={`kacik-${i}`}
              value={k.aciklama}
              onChange={(e) => kodDegistir(i, "aciklama", e.target.value)}
              className={girdi}
            />
            <label htmlFor={`kod-${i}`} className={`${etiketSinifi} mt-3`}>
              Kod *
            </label>
            <textarea
              id={`kod-${i}`}
              rows={8}
              value={k.kod}
              onChange={(e) => kodDegistir(i, "kod", e.target.value)}
              className={`${girdi} font-mono`}
            />
            <button
              type="button"
              onClick={() =>
                setF((o) => ({
                  ...o,
                  kodOrnekleri: o.kodOrnekleri.filter((_, j) => j !== i),
                }))
              }
              className="mt-2 text-sm font-medium text-red-700 hover:underline"
            >
              Bu kod örneğini sil
            </button>
          </div>
        ))}
      </section>

      <div className="mt-8 flex gap-3">
        <button
          type="submit"
          disabled={kaydediliyor}
          className="rounded-lg bg-blue-700 px-6 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <Link
          href="/admin"
          className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
        >
          İptal
        </Link>
      </div>
    </form>
  );
}