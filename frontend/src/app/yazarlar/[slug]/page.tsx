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
    alternates: { canonical: `${SITE_URL}/yazarlar/${yazar.slug}` },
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
  const url = `${SITE_URL}/yazarlar/${yazar.slug}`;

  const fotoAdresi = yazar.profilFotografi
    ? yazar.profilFotografi.startsWith("/")
      ? `${SITE_URL}${yazar.profilFotografi}`
      : yazar.profilFotografi
    : null;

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
          ...(fotoAdresi ? { image: fotoAdresi } : {}),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Yazarlar",
            item: `${SITE_URL}/yazarlar`,
          },
          { "@type": "ListItem", position: 3, name: yazar.ad, item: url },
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
            <Link href="/yazarlar" className="hover:underline">
              Yazarlar
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-slate-800">
            {yazar.ad}
          </li>
        </ol>
      </nav>

      <div className="mt-5 flex items-center gap-4">
        {yazar.profilFotografi ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={yazar.profilFotografi}
            alt={`${yazar.ad} profil fotoğrafı`}
            width={56}
            height={56}
            decoding="async"
            className="h-14 w-14 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-semibold text-blue-800"
          >
            {yazar.ad.charAt(0).toLocaleUpperCase("tr-TR")}
          </span>
        )}
        <div>
          <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
            {yazar.ad}
          </h1>
          <p className="mt-1 pl-4 text-sm text-slate-500">
            {makaleler.length} makale
          </p>
        </div>
      </div>

      {makaleler.length > 0 ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {makaleler.map((m) => (
            <MakaleKarti key={m.slug} m={m} />
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-lg bg-blue-50 p-5 text-slate-700">
          Bu yazarın henüz yayınlanmış makalesi yok.{" "}
          <Link href="/makaleler" className="font-medium text-blue-800 underline">
            Tüm makalelere göz at
          </Link>
          .
        </p>
      )}
    </main>
  );
}