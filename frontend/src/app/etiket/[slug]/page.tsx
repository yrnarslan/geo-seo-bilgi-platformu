import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { Etiket, MakaleListe, SayfaliSonuc } from "@/lib/types";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getEtiket(slug: string) {
  const etiketler = await apiGet<Etiket[]>("/api/etiketler", {
    tags: ["etiketler"],
  });
  return etiketler?.find((e) => e.slug === slug) ?? null;
}

export async function generateStaticParams() {
  try {
    const etiketler = await apiGet<Etiket[]>("/api/etiketler", {
      tags: ["etiketler"],
    });
    return (etiketler ?? []).map((e) => ({ slug: e.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const etiket = await getEtiket(slug);
  if (!etiket) return { title: "Etiket bulunamadı" };
  return {
    title: `${etiket.ad} etiketli makaleler`,
    description: `${etiket.ad} etiketiyle işaretlenmiş makaleler.`,
    alternates: { canonical: `${SITE_URL}/etiket/${etiket.slug}` },
  };
}

export default async function EtiketPage({ params }: Props) {
  const { slug } = await params;
  const etiket = await getEtiket(slug);
  if (!etiket) notFound();

  const sonuc = await apiGet<SayfaliSonuc<MakaleListe>>(
    `/api/makaleler?etiket=${encodeURIComponent(slug)}&sayfaBoyutu=20`,
    { tags: ["makaleler"] }
  );
  const makaleler = sonuc?.ogeler ?? [];
  const url = `${SITE_URL}/etiket/${etiket.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${etiket.ad} etiketli makaleler`,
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
          { "@type": "ListItem", position: 2, name: `#${etiket.ad}`, item: url },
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
        {" / "}#{etiket.ad}
      </nav>
      <h1 className="mt-4 text-3xl font-bold">#{etiket.ad}</h1>
      <p className="mt-1 text-sm text-gray-500">{makaleler.length} makale</p>
      <ul className="mt-8 space-y-6">
        {makaleler.map((m) => (
          <MakaleKarti key={m.slug} m={m} />
        ))}
      </ul>
    </main>
  );
}