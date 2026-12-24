import type { Metadata } from "next";
import Link from "next/link";
import AnaSayfaHero from "@/components/AnaSayfaHero";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_ACIKLAMA, SITE_ADI, SITE_URL } from "@/lib/site";
import type {
  Etiket,
  Konu,
  MakaleListe,
  SayfaliSonuc,
  Terim,
  Yazar,
} from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: `${SITE_ADI} | Web, SEO ve Yazılım Bilgi Makaleleri` },
  description: SITE_ACIKLAMA,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_ADI,
    description: SITE_ACIKLAMA,
    url: "/",
    type: "website",
  },
};

const KAP = "mx-auto w-full max-w-[96rem] px-4 sm:px-6";
// Konu, makale ve yazar bölümleri aynı ızgarayı kullanır, kenarlar hizalanır
const IZGARA = "mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3";

function BolumBasligi({
  baslik,
  href,
  linkAd,
}: {
  baslik: string;
  href: string;
  linkAd: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="border-l-4 border-accent-400 pl-3 text-xl font-bold sm:text-2xl">
        {baslik}
      </h2>
      <Link
        href={href}
        className="whitespace-nowrap text-sm font-semibold text-[#b45309] hover:underline"
      >
        {linkAd} →
      </Link>
    </div>
  );
}

export default async function Home() {
  const [makalelerVeri, konular, terimler, etiketler, yazarlar] =
    await Promise.all([
      apiGet<SayfaliSonuc<MakaleListe>>("/api/makaleler?sayfaBoyutu=6", {
        tags: ["makaleler"],
      }),
      apiGet<Konu[]>("/api/konular", { tags: ["konular"] }),
      apiGet<Terim[]>("/api/terimler", { tags: ["terimler"] }),
      apiGet<Etiket[]>("/api/etiketler", { tags: ["etiketler"] }),
      apiGet<Yazar[]>("/api/yazarlar", { tags: ["yazarlar"] }),
    ]);

  const makaleler = makalelerVeri?.ogeler ?? [];
  const oneCikanKonular = [...(konular ?? [])]
    .sort((a, b) => b.makaleSayisi - a.makaleSayisi)
    .slice(0, 3);
  const terimListe = (terimler ?? []).slice(0, 12);
  const populerEtiketler = [...(etiketler ?? [])]
    .sort((a, b) => b.makaleSayisi - a.makaleSayisi)
    .slice(0, 12);
  const yazarListe = [...(yazarlar ?? [])]
    .sort((a, b) => b.makaleSayisi - a.makaleSayisi)
    .slice(0, 6);

  // İstatistik bandı: sayılar mevcut API yanıtlarından gelir
  const istatistikler = [
    { ad: "Makale", sayi: makalelerVeri?.toplamKayit ?? 0 },
    { ad: "Konu", sayi: konular?.length ?? 0 },
    { ad: "Sözlük terimi", sayi: terimler?.length ?? 0 },
    { ad: "Etiket", sayi: etiketler?.length ?? 0 },
    { ad: "Yazar", sayi: yazarlar?.length ?? 0 },
  ];

  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_ADI,
    url: SITE_URL,
    description: SITE_ACIKLAMA,
    inLanguage: "tr",
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webSite).replace(/</g, "\\u003c"),
        }}
      />

      <AnaSayfaHero populer={terimListe.slice(0, 4)} />

      {makalelerVeri && (
        <section
          aria-label="Platform istatistikleri"
          className="border-b border-slate-200 bg-white"
        >
          <dl
            className={`${KAP} grid grid-cols-2 gap-y-4 py-5 sm:grid-cols-5 sm:divide-x sm:divide-slate-200`}
          >
            {istatistikler.map((s, i) => (
              <div
                key={s.ad}
                className={`flex flex-col-reverse items-center text-center ${
                  i === istatistikler.length - 1
                    ? "col-span-2 sm:col-span-1"
                    : ""
                }`}
              >
                <dt className="text-sm text-slate-600">{s.ad}</dt>
                <dd className="text-2xl font-bold text-blue-800">
                  {s.sayi.toLocaleString("tr-TR")}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className={`${KAP} space-y-14 py-10`}>
        {oneCikanKonular.length > 0 && (
          <section>
            <BolumBasligi
              baslik="Öne çıkan konular"
              href="/konular"
              linkAd="Tüm konular"
            />
            <ul className={IZGARA}>
              {oneCikanKonular.map((k) => (
                <li key={k.slug}>
                  <Link
                    href={`/konular/${k.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                  >
                    <h3 className="text-lg font-semibold text-blue-900 group-hover:underline">
                      {k.ad}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {k.makaleSayisi} makale
                    </p>
                    {k.aciklama && (
                      <p className="mt-3 flex-1 text-sm leading-6 text-slate-700">
                        {k.aciklama}
                      </p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <BolumBasligi
            baslik="Son makaleler"
            href="/makaleler"
            linkAd="Tüm makaleler"
          />
          {makaleler.length === 0 ? (
            <p className="mt-5 text-slate-600">Henüz yayınlanmış makale yok.</p>
          ) : (
            <ul className={IZGARA}>
              {makaleler.map((m) => (
                <MakaleKarti key={m.slug} m={m} baslik="h3" />
              ))}
            </ul>
          )}
        </section>

        {terimListe.length > 0 && (
          <section>
            <BolumBasligi
              baslik="Sözlükten terimleri keşfet"
              href="/sozluk"
              linkAd="Sözlük"
            />
            <ul className="mt-5 flex flex-wrap gap-2">
              {terimListe.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/sozluk/${t.slug}`}
                    className="inline-block rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-sm font-medium text-blue-900 hover:bg-blue-100"
                  >
                    {t.ad}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {populerEtiketler.length > 0 && (
          <section>
            <BolumBasligi
              baslik="Popüler etiketler"
              href="/etiketler"
              linkAd="Tüm etiketler"
            />
            <ul className="mt-5 flex flex-wrap gap-2">
              {populerEtiketler.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/etiketler/${e.slug}`}
                    className="inline-block rounded-full bg-blue-50 px-3.5 py-1.5 text-sm font-medium text-blue-900 hover:bg-blue-100"
                  >
                    #{e.ad}
                    <span className="ml-1.5 text-xs text-slate-600">
                      {e.makaleSayisi}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {yazarListe.length > 0 && (
          <section>
            <BolumBasligi
              baslik="Yazarlar"
              href="/yazarlar"
              linkAd="Tüm yazarlar"
            />
            <ul className={IZGARA}>
              {yazarListe.map((y) => (
                <li key={y.slug}>
                  <Link
                    href={`/yazarlar/${y.slug}`}
                    className="flex h-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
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
                      <span className="block font-semibold text-blue-900">
                        {y.ad}
                      </span>
                      <span className="block text-sm text-slate-600">
                        {y.makaleSayisi} makale
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}