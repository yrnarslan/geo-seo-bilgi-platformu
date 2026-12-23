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
    alternates: { canonical: `${SITE_URL}/etiketler/${etiket.slug}` },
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
  const url = `${SITE_URL}/etiketler/${etiket.slug}`;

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
          {
            "@type": "ListItem",
            position: 2,
            name: "Etiketler",
            item: `${SITE_URL}/etiketler`,
          },
          { "@type": "ListItem", position: 3, name: `#${etiket.ad}`, item: url },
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
            <Link href="/etiketler" className="hover:underline">
              Etiketler
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-slate-800">
            #{etiket.ad}
          </li>
        </ol>
      </nav>

      <h1 className="mt-5 border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        #{etiket.ad}
      </h1>
      <p className="mt-3 leading-7 text-slate-700">
        {etiket.ad} etiketiyle işaretlenmiş makaleler.
      </p>
      <p className="mt-2 text-sm text-slate-500">{makaleler.length} makale</p>

      {makaleler.length > 0 ? (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {makaleler.map((m) => (
            <MakaleKarti key={m.slug} m={m} />
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-lg bg-blue-50 p-5 text-slate-700">
          Bu etiketle işaretlenmiş yayınlanmış makale yok.{" "}
          <Link href="/makaleler" className="font-medium text-blue-800 underline">
            Tüm makalelere göz at
          </Link>
          .
        </p>
      )}
    </main>
  );
}