import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { MakaleListe, SayfaliSonuc, Yazar } from "@/lib/types";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getYazar(slug: string) {
  const yazarlar = await apiGet<Yazar[]>("/api/yazarlar", {
    tags: ["yazarlar"],
  });
  return yazarlar?.find((y) => y.slug === slug) ?? null;
}

export async function generateStaticParams() {
  try {
    const yazarlar = await apiGet<Yazar[]>("/api/yazarlar", {
      tags: ["yazarlar"],
    });
    return (yazarlar ?? []).map((y) => ({ slug: y.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const yazar = await getYazar(slug);
  if (!yazar) return { title: "Yazar bulunamadı" };
  return {
    title: `${yazar.ad} - Yazar`,
    description: `${yazar.ad} tarafından yazılan makaleler.`,
    alternates: { canonical: `${SITE_URL}/yazar/${yazar.slug}` },
  };
}

export default async function YazarPage({ params }: Props) {
  const { slug } = await params;
  const yazar = await getYazar(slug);
  if (!yazar) notFound();

  const sonuc = await apiGet<SayfaliSonuc<MakaleListe>>(
    `/api/makaleler?yazar=${encodeURIComponent(slug)}&sayfaBoyutu=20`,
    { tags: ["makaleler"] }
  );
  const makaleler = sonuc?.ogeler ?? [];
  const url = `${SITE_URL}/yazar/${yazar.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        url,
        inLanguage: "tr",
        mainEntity: {
          "@type": "Person",
          name: yazar.ad,
          url,
          ...(yazar.profilFotografi ? { image: yazar.profilFotografi } : {}),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: yazar.ad, item: url },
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
        {yazar.ad}
      </nav>
      <h1 className="mt-4 text-3xl font-bold">{yazar.ad}</h1>
      <p className="mt-1 text-sm text-gray-500">{makaleler.length} makale</p>
      <ul className="mt-8 space-y-6">
        {makaleler.map((m) => (
          <MakaleKarti key={m.slug} m={m} />
        ))}
      </ul>
    </main>
  );
}