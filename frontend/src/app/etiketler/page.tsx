import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { Etiket } from "@/lib/types";

export const revalidate = 60;

const ACIKLAMA =
  "Makaleleri etiketlere göre keşfet. Her etiketin yanındaki sayı, o etikete bağlı makale sayısını gösterir.";

export const metadata: Metadata = {
  title: "Etiketler",
  description: ACIKLAMA,
  alternates: { canonical: "/etiketler" },
  openGraph: {
    title: `Etiketler | ${SITE_ADI}`,
    description: ACIKLAMA,
    url: "/etiketler",
    type: "website",
  },
};

export default async function EtiketlerSayfasi() {
  const veri = await apiGet<Etiket[]>("/api/etiketler", { tags: ["etiketler"] });
  const etiketler = [...(veri ?? [])].sort((a, b) =>
    a.ad.localeCompare(b.ad, "tr-TR"),
  );

  const koleksiyon = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Etiketler",
    url: `${SITE_URL}/etiketler`,
    isPartOf: { "@type": "WebSite", name: SITE_ADI, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: etiketler.map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/etiketler/${e.slug}`,
        name: e.ad,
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
          Etiketler
        </h1>
        <p className="mt-3 text-slate-700">{ACIKLAMA}</p>
        <p className="mt-2 text-sm text-slate-600">
          {etiketler.length} etiket
        </p>
      </header>

      {etiketler.length === 0 ? (
        <p className="mt-8 text-slate-700">Henüz etiket eklenmemiş.</p>
      ) : (
        <ul className="mt-8 flex flex-wrap gap-3">
          {etiketler.map((e) => (
            <li key={e.slug}>
              <Link
                href={`/etiketler/${e.slug}`}
                className="inline-block rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-100"
              >
                #{e.ad}
                <span className="ml-2 text-xs text-slate-600">
                  {e.makaleSayisi}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}