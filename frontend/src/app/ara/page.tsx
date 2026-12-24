import type { Metadata } from "next";
import Link from "next/link";
import AramaKutusu from "@/components/AramaKutusu";
import MakaleKarti from "@/components/MakaleKarti";
import Vurgula from "@/components/Vurgula";
import { apiGet } from "@/lib/api";
import type { MakaleListe } from "@/lib/types";

type Arama = Promise<Record<string, string | string[] | undefined>>;

type Grup<T> = { toplam: number; ogeler: T[] };
type TerimSonuc = { ad: string; slug: string; kisaTanim?: string | null };
type KonuSonuc = {
  ad: string;
  slug: string;
  aciklama?: string | null;
  makaleSayisi?: number;
};
type YazarSonuc = {
  ad: string;
  slug: string;
  makaleSayisi?: number;
  profilFotografi?: string | null;
};
type AramaSonucu = {
  sorgu: string;
  toplamSonuc: number;
  makaleler: Grup<MakaleListe>;
  terimler: Grup<TerimSonuc>;
  konular: Grup<KonuSonuc>;
  yazarlar: Grup<YazarSonuc>;
};

const SEKMELER = ["makaleler", "terimler", "konular", "yazarlar"] as const;
type Sekme = "tumu" | (typeof SEKMELER)[number];

const SEKME_ADLARI: Record<Sekme, string> = {
  tumu: "Tümü",
  makaleler: "Makaleler",
  terimler: "Terimler",
  konular: "Konular",
  yazarlar: "Yazarlar",
};

function tekil(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function sekmeAl(v: string | string[] | undefined): Sekme {
  const s = tekil(v) ?? "";
  return (SEKMELER as readonly string[]).includes(s) ? (s as Sekme) : "tumu";
}

function adres(q: string, sekme: Sekme) {
  const p = new URLSearchParams({ q });
  if (sekme !== "tumu") p.set("sekme", sekme);
  return `/ara?${p.toString()}`;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Arama;
}): Promise<Metadata> {
  const sp = await searchParams;
  const q = (tekil(sp.q) ?? "").trim().slice(0, 100);

  return {
    title: q ? `“${q}” araması` : "Arama",
    description: "Makale, terim, konu ve yazarlar arasında arama yap.",
    alternates: { canonical: "/ara" },
    robots: { index: false, follow: true },
  };
}

function Bolum({
  baslik,
  sayi,
  children,
}: {
  baslik: string;
  sayi: number;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">
        {baslik}{" "}
        <span className="text-base font-medium text-slate-600">({sayi})</span>
      </h2>
      {children}
    </section>
  );
}

const KUCUK_KART =
  "block h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md";

export default async function AramaSayfasi({
  searchParams,
}: {
  searchParams: Arama;
}) {
  const sp = await searchParams;
  const q = (tekil(sp.q) ?? "").trim().slice(0, 100);
  const sekme = sekmeAl(sp.sekme);

  let sonuc: AramaSonucu | null = null;
  let hata = false;

  if (q) {
    try {
      sonuc = await apiGet<AramaSonucu>(
        `/api/ara?q=${encodeURIComponent(q)}`,
        { revalidate: 30, tags: ["arama"] },
      );
    } catch {
      hata = true;
    }
  }

  const sayilar: Record<Sekme, number> = {
    tumu: sonuc?.toplamSonuc ?? 0,
    makaleler: sonuc?.makaleler?.toplam ?? 0,
    terimler: sonuc?.terimler?.toplam ?? 0,
    konular: sonuc?.konular?.toplam ?? 0,
    yazarlar: sonuc?.yazarlar?.toplam ?? 0,
  };

  const goster = (t: Exclude<Sekme, "tumu">) =>
    sekme === "tumu" || sekme === t;

  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <header>
        <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
          Arama
        </h1>
        <p className="mt-3 text-slate-700">
          {!q
            ? "Aramak istediğin kelimeyi yaz."
            : hata
              ? `“${q}” araması şu an yapılamadı.`
              : `“${q}” için ${sayilar.tumu} sonuç`}
        </p>
      </header>

      {(!q || hata || sayilar.tumu === 0) && (
        <div className="mt-6 max-w-xl">
          <AramaKutusu id="arama-sonuc" varsayilan={q} />
        </div>
      )}

      {hata && (
        <p className="mt-6 text-slate-700">Lütfen biraz sonra tekrar dene.</p>
      )}

      {q && !hata && sayilar.tumu === 0 && (
        <div className="mt-6 text-slate-700">
          <p>
            Sonuç bulunamadı. Yazımı kontrol edebilir veya daha kısa bir kelime
            deneyebilirsin.
          </p>
          <p className="mt-3">
            Göz atmak için:{" "}
            <Link href="/makaleler" className="font-medium text-blue-800 underline">
              Makaleler
            </Link>
            ,{" "}
            <Link href="/sozluk" className="font-medium text-blue-800 underline">
              Sözlük
            </Link>
            ,{" "}
            <Link href="/konular" className="font-medium text-blue-800 underline">
              Konular
            </Link>
          </p>
        </div>
      )}

      {q && !hata && sonuc && sayilar.tumu > 0 && (
        <>
          <nav
            aria-label="Sonuç türü"
            className="mt-6 flex flex-wrap gap-2 border-b border-slate-200"
          >
            {(["tumu", ...SEKMELER] as Sekme[]).map((s) => {
              const aktif = sekme === s;
              return (
                <Link
                  key={s}
                  href={adres(q, s)}
                  aria-current={aktif ? "page" : undefined}
                  className={
                    aktif
                      ? "-mb-px border-b-2 border-blue-700 px-4 py-2 text-sm font-semibold text-blue-800"
                      : "-mb-px border-b-2 border-transparent px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-800"
                  }
                >
                  {SEKME_ADLARI[s]}
                  <span className="ml-1.5 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-900">
                    {sayilar[s]}
                  </span>
                </Link>
              );
            })}
          </nav>

          {sekme !== "tumu" && sayilar[sekme] === 0 && (
            <p className="mt-8 text-slate-700">
              Bu türde sonuç yok.{" "}
              <Link
                href={adres(q, "tumu")}
                className="font-medium text-blue-800 underline"
              >
                Tüm sonuçlara dön
              </Link>
            </p>
          )}

          {goster("makaleler") && sayilar.makaleler > 0 && (
            <Bolum baslik="Makaleler" sayi={sayilar.makaleler}>
              <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {sonuc.makaleler.ogeler.map((m) => (
                  <MakaleKarti key={m.slug} m={m} baslik="h3" vurgu={q} />
                ))}
              </ul>
            </Bolum>
          )}

          {goster("terimler") && sayilar.terimler > 0 && (
            <Bolum baslik="Terimler" sayi={sayilar.terimler}>
              <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {sonuc.terimler.ogeler.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/sozluk/${t.slug}`} className={KUCUK_KART}>
                      <h3 className="font-semibold text-blue-900">
                        <Vurgula metin={t.ad} sorgu={q} />
                      </h3>
                      {t.kisaTanim && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-700">
                          <Vurgula metin={t.kisaTanim} sorgu={q} />
                        </p>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </Bolum>
          )}

          {goster("konular") && sayilar.konular > 0 && (
            <Bolum baslik="Konular" sayi={sayilar.konular}>
              <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {sonuc.konular.ogeler.map((k) => (
                  <li key={k.slug}>
                    <Link href={`/konular/${k.slug}`} className={KUCUK_KART}>
                      <h3 className="font-semibold text-blue-900">
                        <Vurgula metin={k.ad} sorgu={q} />
                      </h3>
                      {typeof k.makaleSayisi === "number" && (
                        <p className="mt-1 text-xs text-slate-600">
                          {k.makaleSayisi} makale
                        </p>
                      )}
                      {k.aciklama && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-700">
                          <Vurgula metin={k.aciklama} sorgu={q} />
                        </p>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </Bolum>
          )}

          {goster("yazarlar") && sayilar.yazarlar > 0 && (
            <Bolum baslik="Yazarlar" sayi={sayilar.yazarlar}>
              <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {sonuc.yazarlar.ogeler.map((y) => (
                  <li key={y.slug}>
                    <Link
                      href={`/yazarlar/${y.slug}`}
                      className={`${KUCUK_KART} flex items-center gap-4`}
                    >
                      {y.profilFotografi ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={y.profilFotografi}
                          alt=""
                          width={48}
                          height={48}
                          loading="lazy"
                          decoding="async"
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-900"
                        >
                          {y.ad.charAt(0).toLocaleUpperCase("tr-TR")}
                        </span>
                      )}
                      <span>
                        <h3 className="font-semibold text-blue-900">
                          <Vurgula metin={y.ad} sorgu={q} />
                        </h3>
                        {typeof y.makaleSayisi === "number" && (
                          <span className="block text-sm text-slate-600">
                            {y.makaleSayisi} makale
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Bolum>
          )}
        </>
      )}
    </main>
  );
}