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
    alternates: { canonical: `${SITE_URL}/konu/${konu.slug}` },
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
  const url = `${SITE_URL}/konu/${konu.slug}`;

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
          { "@type": "ListItem", position: 2, name: konu.ad, item: url },
        ],
      },
    ],
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd data={jsonLd} />
      <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
        <Link href="/" className="hover:underline">
          Ana Sayfa
        </Link>
        {" / "}
        {konu.ad}
      </nav>
      <h1 className="mt-4 text-3xl font-bold">{konu.ad}</h1>
      {konu.aciklama && <p className="mt-2 text-gray-600">{konu.aciklama}</p>}
      <p className="mt-1 text-sm text-gray-500">{makaleler.length} makale</p>
      <ul className="mt-8 space-y-6">
        {makaleler.map((m) => (
          <MakaleKarti key={m.slug} m={m} />
        ))}
      </ul>
    </main>
  );
}