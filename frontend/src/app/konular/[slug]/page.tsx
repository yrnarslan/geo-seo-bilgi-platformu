import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { Konu, MakaleListe, SayfaliSonuc } from "@/lib/types";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getKonu(slug: string) {
  const konular = await apiGet<Konu[]>("/api/konular", { tags: ["konular"] });
  return konular?.find((k) => k.slug === slug) ?? null;
}

export async function generateStaticParams() {
  try {
    const konular = await apiGet<Konu[]>("/api/konular", { tags: ["konular"] });
    return (konular ?? []).map((k) => ({ slug: k.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const konu = await getKonu(slug);
  if (!konu) return { title: "Konu bulunamadı" };
  return {
    title: `${konu.ad} makaleleri`,
    description: konu.aciklama ?? `${konu.ad} konulu makaleler`,
    alternates: { canonical: `${SITE_URL}/konular/${konu.slug}` },
  };
}

export default async function KonuPage({ params }: Props) {
  const { slug } = await params;
  const konu = await getKonu(slug);
  if (!konu) notFound();

  const sonuc = await apiGet<SayfaliSonuc<MakaleListe>>(
    `/api/makaleler?konu=${encodeURIComponent(slug)}&sayfaBoyutu=20`,
    { tags: ["makaleler"] }
  );
  const makaleler = sonuc?.ogeler ?? [];
  const url = `${SITE_URL}/konular/${konu.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: konu.ad,
        description: konu.aciklama ?? `${konu.ad} konulu makaleler`,
        url,
        inLanguage: "tr",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: makaleler.map((m, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/makaleler/${m.slug}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Konular",
            item: `${SITE_URL}/konular`,
          },
          { "@type": "ListItem", position: 3, name: konu.ad, item: url },
        ],
      },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />

      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/" className="hover:underline">
              Ana Sayfa
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/konular" className="hover:underline">
              Konular
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-slate-800">
            {konu.ad}
          </li>
        </ol>
      </nav>

      <h1 className="mt-5 border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        {konu.ad}
      </h1>
      {konu.aciklama && (
        <p className="mt-3 leading-7 text-slate-700">{konu.aciklama}</p>
      )}
      <p className="mt-2 text-sm text-slate-500">{makaleler.length} makale</p>

      {makaleler.length > 0 ? (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {makaleler.map((m) => (
            <MakaleKarti key={m.slug} m={m} />
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-lg bg-blue-50 p-5 text-slate-700">
          Bu konuda henüz yayınlanmış makale yok.{" "}
          <Link href="/makaleler" className="font-medium text-blue-800 underline">
            Tüm makalelere göz at
          </Link>
          .
        </p>
      )}
    </main>
  );
}