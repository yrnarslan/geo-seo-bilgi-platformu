import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { Terim } from "@/lib/types";

export const revalidate = 60;

const ACIKLAMA = "Web, SEO ve yazılım terimlerinin kısa ve anlaşılır tanımları.";

export const metadata: Metadata = {
  title: "Sözlük",
  description: ACIKLAMA,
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
        name: `${SITE_ADI} Sözlüğü`,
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
          <li aria-current="page" className="text-slate-800">
            Sözlük
          </li>
        </ol>
      </nav>

      <h1 className="mt-5 border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        Sözlük
      </h1>
      <p className="mt-3 leading-7 text-slate-700">{ACIKLAMA}</p>
      <p className="mt-2 text-sm text-slate-500">{terimler.length} terim</p>

      {harfler.length > 0 && (
        <nav aria-label="Harfler" className="mt-6 flex flex-wrap gap-2">
          {harfler.map((h) => (
            <a
              key={h}
              href={`#harf-${h}`}
              className="flex h-9 min-w-9 items-center justify-center rounded-md border border-blue-200 bg-blue-50 px-2 text-sm font-semibold text-blue-800 hover:bg-accent-200"
            >
              {h}
            </a>
          ))}
        </nav>
      )}

      {terimler.length === 0 && (
        <p className="mt-8 rounded-lg bg-blue-50 p-5 text-slate-700">
          Henüz sözlükte terim yok.
        </p>
      )}

      {harfler.map((h) => (
        <section key={h} className="mt-10">
          <h2
            id={`harf-${h}`}
            className="group scroll-mt-24 border-b border-slate-200 pb-1 text-2xl font-bold text-blue-900"
          >
            <span className="inline-block rounded-md px-2 group-target:bg-accent-200">
              {h}
            </span>
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {gruplar.get(h)!.map((t) => (
              <div
                key={t.slug}
                className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
              >
                <dt className="font-semibold">
                  <Link
                    href={`/sozluk/${t.slug}`}
                    className="text-blue-800 after:absolute after:inset-0 hover:underline"
                  >
                    {t.ad}
                  </Link>
                </dt>
                <dd className="mt-2 leading-7 text-slate-700">{t.kisaTanim}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </main>
  );
}