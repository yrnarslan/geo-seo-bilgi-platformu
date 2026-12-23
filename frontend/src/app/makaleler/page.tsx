import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { Konu, MakaleListe, SayfaliSonuc } from "@/lib/types";

const SAYFA_BOYUTU = 6;

const ACIKLAMA =
  "Web, SEO ve yazılım konularında yayınlanan tüm bilgi makaleleri. Konuya göre filtreleyerek ihtiyacın olan teknik bilgiye hızlıca ulaşabilirsin.";

type Arama = Promise<Record<string, string | string[] | undefined>>;

function tekil(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function sayfaNo(v: string | string[] | undefined) {
  const n = parseInt(tekil(v) ?? "1", 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

function adres(sayfa: number, konu?: string) {
  const p = new URLSearchParams();
  if (konu) p.set("konu", konu);
  if (sayfa > 1) p.set("sayfa", String(sayfa));
  const s = p.toString();
  return s ? `/makaleler?${s}` : "/makaleler";
}

function numaralar(aktif: number, toplam: number): (number | "...")[] {
  const kume = new Set<number>([1, toplam, aktif - 1, aktif, aktif + 1]);
  const liste = [...kume]
    .filter((n) => n >= 1 && n <= toplam)
    .sort((a, b) => a - b);
  const sonuc: (number | "...")[] = [];
  liste.forEach((n, i) => {
    if (i > 0 && n - liste[i - 1] > 1) sonuc.push("...");
    sonuc.push(n);
  });
  return sonuc;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Arama;
}): Promise<Metadata> {
  const sp = await searchParams;
  const sayfa = sayfaNo(sp.sayfa);
  const konu = tekil(sp.konu)?.trim() || undefined;

  return {
    title: sayfa > 1 ? `Tüm makaleler - Sayfa ${sayfa}` : "Tüm makaleler",
    description: ACIKLAMA,
    alternates: { canonical: konu ? "/makaleler" : adres(sayfa) },
    robots: konu ? { index: false, follow: true } : undefined,
  };
}

export default async function MakalelerSayfasi({
  searchParams,
}: {
  searchParams: Arama;
}) {
  const sp = await searchParams;
  const sayfa = sayfaNo(sp.sayfa);
  const konuSlug = tekil(sp.konu)?.trim() || undefined;

  const yol =
    `/api/makaleler?sayfa=${sayfa}&sayfaBoyutu=${SAYFA_BOYUTU}` +
    (konuSlug ? `&konu=${encodeURIComponent(konuSlug)}` : "");

  const [veri, konular] = await Promise.all([
    apiGet<SayfaliSonuc<MakaleListe>>(yol, { tags: ["makaleler"] }),
    apiGet<Konu[]>("/api/konular", { tags: ["konular"] }),
  ]);

  if (!veri) notFound();
  if (veri.toplamSayfa > 0 && sayfa > veri.toplamSayfa) notFound();

  const makaleler = veri.ogeler;

  const koleksiyon = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tüm makaleler",
    url: `${SITE_URL}${adres(sayfa, konuSlug)}`,
    isPartOf: { "@type": "WebSite", name: SITE_ADI, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: makaleler.map((m, i) => ({
        "@type": "ListItem",
        position: (sayfa - 1) * SAYFA_BOYUTU + i + 1,
        url: `${SITE_URL}/makaleler/${m.slug}`,
        name: m.baslik,
      })),
    },
  };

  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(koleksiyon).replace(/</g, "\\u003c"),
        }}
      />

      <header>
        <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
          Tüm makaleler
        </h1>
        <p className="mt-3 text-slate-700">{ACIKLAMA}</p>
        <p className="mt-2 text-sm text-slate-600">
          {veri.toplamKayit} makale
          {konuSlug ? " (seçili konuya göre filtrelendi)" : ""}
        </p>
      </header>

      {konular && konular.length > 0 && (
        <nav aria-label="Konuya göre filtrele" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/makaleler"
                aria-current={!konuSlug ? "page" : undefined}
                className={
                  !konuSlug
                    ? "inline-block rounded-full border border-blue-700 bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white"
                    : "inline-block rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-sm font-medium text-blue-900 hover:bg-blue-100"
                }
              >
                Tümü
              </Link>
            </li>
            {konular.map((k) => {
              const aktif = konuSlug === k.slug;
              return (
                <li key={k.slug}>
                  <Link
                    href={adres(1, k.slug)}
                    aria-current={aktif ? "page" : undefined}
                    className={
                      aktif
                        ? "inline-block rounded-full border border-blue-700 bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white"
                        : "inline-block rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-sm font-medium text-blue-900 hover:bg-blue-100"
                    }
                  >
                    {k.ad}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {makaleler.length === 0 ? (
        <p className="mt-8 text-slate-700">
          Bu filtreyle eşleşen makale yok.{" "}
          <Link href="/makaleler" className="font-medium text-blue-800 underline">
            Tüm makalelere dön
          </Link>
        </p>
      ) : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {makaleler.map((m) => (
            <MakaleKarti key={m.slug} m={m} />
          ))}
        </ul>
      )}

      {veri.toplamSayfa > 1 && (
        <nav
          aria-label="Sayfalama"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {sayfa > 1 && (
            <Link
              href={adres(sayfa - 1, konuSlug)}
              rel="prev"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-blue-900 hover:bg-blue-50"
            >
              ← Önceki
            </Link>
          )}

          {numaralar(sayfa, veri.toplamSayfa).map((n, i) =>
            n === "..." ? (
              <span key={`bosluk-${i}`} className="px-1 text-slate-600">
                …
              </span>
            ) : (
              <Link
                key={n}
                href={adres(n, konuSlug)}
                aria-current={n === sayfa ? "page" : undefined}
                aria-label={`Sayfa ${n}`}
                className={
                  n === sayfa
                    ? "inline-flex min-w-10 items-center justify-center rounded-lg border border-blue-700 bg-blue-700 px-3 py-2 text-sm font-medium text-white"
                    : "inline-flex min-w-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-blue-900 hover:bg-blue-50"
                }
              >
                {n}
              </Link>
            ),
          )}

          {sayfa < veri.toplamSayfa && (
            <Link
              href={adres(sayfa + 1, konuSlug)}
              rel="next"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-blue-900 hover:bg-blue-50"
            >
              Sonraki →
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}