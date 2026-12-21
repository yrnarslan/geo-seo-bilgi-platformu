import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { Terim } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Sözlük",
  description:
    "Web, SEO ve yazılım terimlerinin kısa ve anlaşılır tanımları.",
  alternates: { canonical: `${SITE_URL}/sozluk` },
};

export default async function SozlukPage() {
  const terimler =
    (await apiGet<Terim[]>("/api/terimler", { tags: ["terimler"] })) ?? [];

  const gruplar = new Map<string, Terim[]>();
  for (const t of terimler) {
    const harf = t.ad.charAt(0).toLocaleUpperCase("tr-TR");
    gruplar.set(harf, [...(gruplar.get(harf) ?? []), t]);
  }
  const harfler = [...gruplar.keys()].sort((a, b) => a.localeCompare(b, "tr"));

  const url = `${SITE_URL}/sozluk`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTermSet",
        "@id": `${url}#set`,
        name: "Bilgi Platformu Sözlüğü",
        url,
        inLanguage: "tr",
        hasDefinedTerm: terimler.map((t) => ({
          "@type": "DefinedTerm",
          name: t.ad,
          description: t.kisaTanim,
          url: `${SITE_URL}/sozluk/${t.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Sözlük", item: url },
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
        {" / Sözlük"}
      </nav>
      <h1 className="mt-4 text-3xl font-bold">Sözlük</h1>
      <p className="mt-2 text-gray-600">
        Web, SEO ve yazılım terimlerinin kısa tanımları.
      </p>

      <nav aria-label="Harfler" className="mt-6 flex flex-wrap gap-2">
        {harfler.map((h) => (
          <a
            key={h}
            href={`#harf-${h}`}
            className="rounded border px-3 py-1 text-sm hover:bg-gray-100"
          >
            {h}
          </a>
        ))}
      </nav>

      {harfler.map((h) => (
        <section key={h} id={`harf-${h}`} className="mt-8">
          <h2 className="border-b pb-1 text-2xl font-semibold">{h}</h2>
          <dl className="mt-4 space-y-4">
            {gruplar.get(h)!.map((t) => (
              <div key={t.slug}>
                <dt className="font-semibold">
                  <Link
                    href={`/sozluk/${t.slug}`}
                    className="text-blue-700 hover:underline"
                  >
                    {t.ad}
                  </Link>
                </dt>
                <dd className="mt-1 text-gray-800">{t.kisaTanim}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </main>
  );
}