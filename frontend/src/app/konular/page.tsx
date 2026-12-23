import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { Konu } from "@/lib/types";

export const revalidate = 60;

const ACIKLAMA =
  "Web, SEO ve yazılım dünyasının ana konu başlıkları. Bir konu seç, o konudaki makalelere ve sözlük terimlerine ulaş.";

export const metadata: Metadata = {
  title: "Konular",
  description: ACIKLAMA,
  alternates: { canonical: "/konular" },
  openGraph: {
    title: `Konular | ${SITE_ADI}`,
    description: ACIKLAMA,
    url: "/konular",
    type: "website",
  },
};

export default async function KonularSayfasi() {
  const veri = await apiGet<Konu[]>("/api/konular", { tags: ["konular"] });
  const konular = [...(veri ?? [])].sort((a, b) =>
    a.ad.localeCompare(b.ad, "tr-TR"),
  );

  const koleksiyon = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Konular",
    url: `${SITE_URL}/konular`,
    isPartOf: { "@type": "WebSite", name: SITE_ADI, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: konular.map((k, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/konular/${k.slug}`,
        name: k.ad,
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
          Konular
        </h1>
        <p className="mt-3 text-slate-700">{ACIKLAMA}</p>
      </header>

      {konular.length === 0 ? (
        <p className="mt-8 text-slate-700">Henüz konu eklenmemiş.</p>
      ) : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {konular.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/konular/${k.slug}`}
                className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <h2 className="text-lg font-semibold text-blue-900 group-hover:underline">
                  {k.ad}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  {k.makaleSayisi} makale
                  {k.altKonuSayisi > 0 ? ` · ${k.altKonuSayisi} alt konu` : ""}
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
      )}
    </main>
  );
}