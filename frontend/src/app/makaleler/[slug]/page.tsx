import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { MakaleDetay } from "@/lib/types";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

function getMakale(slug: string) {
    return apiGet<MakaleDetay>(`/api/makaleler/${encodeURIComponent(slug)}`, {
    tags: ["makaleler", `makale-${slug}`],
  });
}

export async function generateStaticParams() {
  try {
    const sitemap = await apiGet<{ makaleler: { slug: string }[] }>(
      "/api/sitemap",
      { tags: ["makaleler"] }
    );
    return (sitemap?.makaleler ?? []).map((m) => ({ slug: m.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMakale(slug);
  if (!m) return { title: "Makale bulunamadı" };

  const url = `${SITE_URL}/makaleler/${m.slug}`;
  const baslik = m.seoBaslik ?? m.baslik;
  const aciklama = m.seoAciklama ?? m.ozet;

  return {
    title: baslik,
    description: aciklama,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: baslik,
      description: aciklama,
      publishedTime: m.yayinTarihi,
      modifiedTime: m.guncellemeTarihi,
      authors: [m.yazar.ad],
    },
  };
}

export default async function MakalePage({ params }: Props) {
  const { slug } = await params;
  const m = await getMakale(slug);
  if (!m) notFound();

  const url = `${SITE_URL}/makaleler/${m.slug}`;

  const graph: object[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: m.baslik,
      description: m.seoAciklama ?? m.ozet,
      datePublished: m.yayinTarihi,
      dateModified: m.guncellemeTarihi,
      inLanguage: "tr",
      mainEntityOfPage: url,
      articleSection: m.konu.ad,
      keywords: m.etiketler.map((e) => e.ad).join(", "),
      author: {
        "@type": "Person",
        name: m.yazar.ad,
        url: `${SITE_URL}/yazar/${m.yazar.slug}`,
      },
      publisher: {
        "@type": "Organization",
        name: "Bilgi Platformu",
        url: SITE_URL,
      },
      ...(m.kapakGorseli ? { image: m.kapakGorseli } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: m.konu.ad,
          item: `${SITE_URL}/konu/${m.konu.slug}`,
        },
        { "@type": "ListItem", position: 3, name: m.baslik, item: url },
      ],
    },
  ];

  if (m.sss.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: m.sss.map((s) => ({
        "@type": "Question",
        name: s.soru,
        acceptedAnswer: { "@type": "Answer", text: s.cevap },
      })),
    });
  }

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
        <Link href="/" className="hover:underline">
          Ana Sayfa
        </Link>
        {" / "}
        <Link href={`/konu/${m.konu.slug}`} className="hover:underline">
          {m.konu.ad}
        </Link>
      </nav>

      <article className="mt-6">
        <header>
          <h1 className="text-3xl font-bold">{m.baslik}</h1>
          <p className="mt-3 text-sm text-gray-600">
            <Link href={`/yazar/${m.yazar.slug}`} className="hover:underline">
              {m.yazar.ad}
            </Link>
            {" · "}
            <time dateTime={m.yayinTarihi}>
              {new Date(m.yayinTarihi).toLocaleDateString("tr-TR")}
            </time>
            {" · Güncelleme: "}
            <time dateTime={m.guncellemeTarihi}>
              {new Date(m.guncellemeTarihi).toLocaleDateString("tr-TR")}
            </time>
            {` · ${m.okumaSuresiDk} dk okuma`}
          </p>
        </header>

        <section className="mt-6 rounded-lg border-l-4 border-blue-600 bg-blue-50 p-4">
          <p className="text-sm font-semibold">Kısaca</p>
          <p className="mt-1 text-gray-800">{m.ozet}</p>
        </section>

        <div className="mt-6 [&_a]:text-blue-700 [&_a]:underline [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_p]:leading-7 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          <ReactMarkdown>{m.icerik}</ReactMarkdown>
        </div>

        {m.kodOrnekleri.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Kod örnekleri</h2>
            {m.kodOrnekleri.map((k, i) => (
              <figure key={i} className="mt-4">
                {k.baslik && (
                  <figcaption className="font-mono text-sm text-gray-700">
                    {k.baslik}
                  </figcaption>
                )}
                {k.aciklama && (
                  <p className="mt-1 text-sm text-gray-600">{k.aciklama}</p>
                )}
                <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  <code className={`language-${k.dil}`}>{k.kod}</code>
                </pre>
              </figure>
            ))}
          </section>
        )}

        {m.sss.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Sıkça sorulan sorular</h2>
            <div className="mt-4 space-y-5">
              {m.sss.map((s, i) => (
                <div key={i}>
                  <h3 className="text-lg font-semibold">{s.soru}</h3>
                  <p className="mt-1 leading-7 text-gray-800">{s.cevap}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {m.terimler.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Bu yazıdaki terimler</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {m.terimler.map((t) => (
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

        {m.etiketler.length > 0 && (
          <footer className="mt-8 text-sm text-gray-600">
            Etiketler:{" "}
            {m.etiketler.map((e, i) => (
              <span key={e.slug}>
                {i > 0 && ", "}
                <Link href={`/etiket/${e.slug}`} className="hover:underline">
                  #{e.ad}
                </Link>
              </span>
            ))}
          </footer>
        )}
      </article>
    </main>
  );
}