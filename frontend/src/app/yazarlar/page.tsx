import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { Yazar } from "@/lib/types";

export const revalidate = 60;

const ACIKLAMA =
  "Bilgi Pusulası makalelerini yazan yazarlar. Bir yazar seç, onun tüm makalelerini gör.";

export const metadata: Metadata = {
  title: "Yazarlar",
  description: ACIKLAMA,
  alternates: { canonical: "/yazarlar" },
  openGraph: {
    title: `Yazarlar | ${SITE_ADI}`,
    description: ACIKLAMA,
    url: "/yazarlar",
    type: "website",
  },
};

export default async function YazarlarSayfasi() {
  const veri = await apiGet<Yazar[]>("/api/yazarlar", { tags: ["yazarlar"] });
  const yazarlar = [...(veri ?? [])].sort((a, b) =>
    a.ad.localeCompare(b.ad, "tr-TR"),
  );

  const koleksiyon = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Yazarlar",
    url: `${SITE_URL}/yazarlar`,
    isPartOf: { "@type": "WebSite", name: SITE_ADI, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: yazarlar.map((y, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/yazarlar/${y.slug}`,
        name: y.ad,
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
          Yazarlar
        </h1>
        <p className="mt-3 text-slate-700">{ACIKLAMA}</p>
        <p className="mt-2 text-sm text-slate-600">{yazarlar.length} yazar</p>
      </header>

      {yazarlar.length === 0 ? (
        <p className="mt-8 text-slate-700">Henüz yazar eklenmemiş.</p>
      ) : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {yazarlar.map((y) => (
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
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-900"
                  >
                    {y.ad.charAt(0).toLocaleUpperCase("tr-TR")}
                  </span>
                )}
                <span>
                  <h2 className="text-lg font-semibold text-blue-900">
                    {y.ad}
                  </h2>
                  <span className="block text-sm text-slate-600">
                    {y.makaleSayisi} makale
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}