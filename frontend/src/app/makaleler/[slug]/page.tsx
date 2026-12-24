import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { MakaleDetay } from "@/lib/types";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const KART = "rounded-xl border border-slate-200 bg-white p-6 shadow-sm";
const OG_GORSEL = `${SITE_URL}/og-image.png`;

function getMakale(slug: string) {
  return apiGet<MakaleDetay>(`/api/makaleler/${encodeURIComponent(slug)}`, {
    tags: ["makaleler", `makale-${slug}`],
  });
}

function tarih(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// API saat dilimsiz tarih döndürüyor (UTC); şema ve meta için "Z" ekler,
// saniyeden sonraki kesirleri atar.
function utc(iso: string) {
  return /(?:Z|[+-]\d{2}:\d{2})$/i.test(iso) ? iso : `${iso.slice(0, 19)}Z`;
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
  const gorsel = m.kapakGorseli ?? OG_GORSEL;

  return {
    title: baslik,
    description: aciklama,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: baslik,
      description: aciklama,
      publishedTime: utc(m.yayinTarihi),
      modifiedTime: utc(m.guncellemeTarihi),
      authors: [m.yazar.ad],
      images: [{ url: gorsel }],
    },
    twitter: {
      card: "summary_large_image",
      title: baslik,
      description: aciklama,
      images: [gorsel],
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
      datePublished: utc(m.yayinTarihi),
      dateModified: utc(m.guncellemeTarihi),
      inLanguage: "tr",
      mainEntityOfPage: url,
      articleSection: m.konu.ad,
      keywords: m.etiketler.map((e) => e.ad).join(", "),
      author: {
        "@type": "Person",
        name: m.yazar.ad,
        url: `${SITE_URL}/yazarlar/${m.yazar.slug}`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_ADI,
        url: SITE_URL,
      },
      image: m.kapakGorseli ?? OG_GORSEL,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: m.konu.ad,
          item: `${SITE_URL}/konular/${m.konu.slug}`,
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
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/" className="hover:underline">
              Ana Sayfa
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/konular/${m.konu.slug}`} className="hover:underline">
              {m.konu.ad}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="min-w-0 truncate text-slate-800">
            {m.baslik}
          </li>
        </ol>
      </nav>

      <article className="mt-5">
        <header>
          <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold leading-tight sm:text-3xl">
            {m.baslik}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
            <Link
              href={`/yazarlar/${m.yazar.slug}`}
              className="font-medium text-blue-800 hover:underline"
            >
              {m.yazar.ad}
            </Link>
            <span aria-hidden="true">·</span>
            <time dateTime={utc(m.yayinTarihi)}>{tarih(m.yayinTarihi)}</time>
            <span aria-hidden="true">·</span>
            <span>
              Güncelleme:{" "}
              <time dateTime={utc(m.guncellemeTarihi)}>
                {tarih(m.guncellemeTarihi)}
              </time>
            </span>
            <span aria-hidden="true">·</span>
            <span>{m.okumaSuresiDk} dk okuma</span>
          </p>
        </header>

        <section className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <p className="text-sm font-semibold text-blue-900">Kısaca</p>
          <p className="mt-1 leading-7 text-slate-800">{m.ozet}</p>
        </section>

        <div
          className={`${KART} mt-6 text-base text-slate-800 sm:p-8 [&>:first-child]:mt-0 [&_a]:text-blue-800 [&_a]:underline [&_code]:font-mono [&_code]:text-[0.9em] [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:mt-1.5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_p]:leading-7 [&_pre]:mt-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:p-4 [&_pre]:text-sm [&_pre]:text-slate-100 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6`}
        >
          <ReactMarkdown>{m.icerik}</ReactMarkdown>
        </div>

        {m.kodOrnekleri.length > 0 && (
          <section className={`${KART} mt-6`}>
            <h2 className="text-xl font-semibold">Kod örnekleri</h2>
            {m.kodOrnekleri.map((k, i) => (
              <figure key={i} className="mt-4">
                {k.baslik && (
                  <figcaption className="font-mono text-sm text-slate-700">
                    {k.baslik}
                  </figcaption>
                )}
                {k.aciklama && (
                  <p className="mt-1 text-sm text-slate-600">{k.aciklama}</p>
                )}
                <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                  <code className={`language-${k.dil}`}>{k.kod}</code>
                </pre>
              </figure>
            ))}
          </section>
        )}

        {m.sss.length > 0 && (
          <section className={`${KART} mt-6`}>
            <h2 className="text-xl font-semibold">Sıkça sorulan sorular</h2>
            <div className="mt-4 divide-y divide-slate-200">
              {m.sss.map((s, i) => (
                <div key={i} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-base font-semibold">{s.soru}</h3>
                  <p className="mt-2 leading-7 text-slate-800">{s.cevap}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(m.terimler.length > 0 || m.etiketler.length > 0) && (
          <footer className={`${KART} mt-6 space-y-3 text-sm`}>
            {m.terimler.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-medium text-slate-700">Terimler:</span>
                <ul className="flex flex-wrap gap-2">
                  {m.terimler.map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={`/sozluk/${t.slug}`}
                        className="inline-block rounded-full border border-blue-200 bg-white px-3 py-1 font-medium text-blue-900 hover:bg-blue-100"
                      >
                        {t.ad}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {m.etiketler.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-medium text-slate-700">Etiketler:</span>
                <ul className="flex flex-wrap gap-2">
                  {m.etiketler.map((e) => (
                    <li key={e.slug}>
                      <Link
                        href={`/etiketler/${e.slug}`}
                        className="inline-block rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-900 hover:bg-blue-100"
                      >
                        #{e.ad}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </footer>
        )}
      </article>
    </main>
  );
}