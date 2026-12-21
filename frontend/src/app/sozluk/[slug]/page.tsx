import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type {
  MakaleListe,
  SayfaliSonuc,
  Terim,
  TerimDetay,
} from "@/lib/types";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

function getTerim(slug: string) {
  return apiGet<TerimDetay>(`/api/terimler/${encodeURIComponent(slug)}`, {
    tags: ["terimler", `terim-${slug}`],
  });
}

export async function generateStaticParams() {
  try {
    const terimler = await apiGet<Terim[]>("/api/terimler", {
      tags: ["terimler"],
    });
    return (terimler ?? []).map((t) => ({ slug: t.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const terim = await getTerim(slug);
  if (!terim) return { title: "Terim bulunamadı" };
  return {
    title: terim.seoBaslik ?? `${terim.ad} nedir?`,
    description: terim.seoAciklama ?? terim.kisaTanim,
    alternates: { canonical: `${SITE_URL}/sozluk/${terim.slug}` },
  };
}

export default async function TerimPage({ params }: Props) {
  const { slug } = await params;
  const terim = await getTerim(slug);
  if (!terim) notFound();

  const sonuc = await apiGet<SayfaliSonuc<MakaleListe>>(
    `/api/makaleler?terim=${encodeURIComponent(slug)}&sayfaBoyutu=20`,
    { tags: ["makaleler"] }
  );
  const makaleler = sonuc?.ogeler ?? [];
  const url = `${SITE_URL}/sozluk/${terim.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${url}#term`,
        name: terim.ad,
        description: terim.uzunTanim ?? terim.kisaTanim,
        url,
        inLanguage: "tr",
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          name: "Bilgi Platformu Sözlüğü",
          url: `${SITE_URL}/sozluk`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Sözlük",
            item: `${SITE_URL}/sozluk`,
          },
          { "@type": "ListItem", position: 3, name: terim.ad, item: url },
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
        <Link href="/sozluk" className="hover:underline">
          Sözlük
        </Link>
        {" / "}
        {terim.ad}
      </nav>

      <h1 className="mt-4 text-3xl font-bold">{terim.ad} nedir?</h1>

      <section className="mt-6 rounded-lg border-l-4 border-blue-600 bg-blue-50 p-4">
        <p className="text-sm font-semibold">Tanım</p>
        <p className="mt-1 text-gray-800">{terim.kisaTanim}</p>
      </section>

      {terim.uzunTanim && (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold">Ayrıntılı açıklama</h2>
          <p className="mt-3 leading-7 text-gray-800">{terim.uzunTanim}</p>
        </section>
      )}

      {terim.konular.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">İlgili konular</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {terim.konular.map((k) => (
              <li key={k.slug}>
                <Link
                  href={`/konu/${k.slug}`}
                  className="rounded-full border px-3 py-1 text-sm hover:bg-gray-100"
                >
                  {k.ad}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {terim.iliskiliTerimler.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">İlişkili terimler</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {terim.iliskiliTerimler.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/sozluk/${t.slug}`}
                  className="rounded-full border px-3 py-1 text-sm hover:bg-gray-100"
                >
                  {t.ad}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {makaleler.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">
            {terim.ad} geçen makaleler
          </h2>
          <ul className="mt-4 space-y-6">
            {makaleler.map((m) => (
              <MakaleKarti key={m.slug} m={m} />
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-sm">
        <Link href="/sozluk" className="text-blue-700 hover:underline">
          ← Tüm terimler
        </Link>
      </p>
    </main>
  );
}