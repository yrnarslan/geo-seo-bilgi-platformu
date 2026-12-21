import type { Metadata } from "next";
import MakaleKarti from "@/components/MakaleKarti";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { MakaleListe, SayfaliSonuc } from "@/lib/types";

export const revalidate = 60;

const ACIKLAMA =
  "Web, SEO ve yazılım üzerine kısa ve net bilgi makaleleri, sıkça sorulan sorular ve terim sözlüğü.";

export const metadata: Metadata = {
  title: { absolute: "Bilgi Platformu | Web, SEO ve Yazılım Bilgi Makaleleri" },
  description: ACIKLAMA,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bilgi Platformu",
    description: ACIKLAMA,
    url: "/",
    type: "website",
  },
};

export default async function Home() {
  const veri = await apiGet<SayfaliSonuc<MakaleListe>>(
    "/api/makaleler?sayfaBoyutu=10",
    { tags: ["makaleler"] }
  );
  const makaleler = veri?.ogeler ?? [];

  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Bilgi Platformu",
    url: SITE_URL,
    description: ACIKLAMA,
    inLanguage: "tr",
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webSite).replace(/</g, "\\u003c"),
        }}
      />

      <h1 className="text-3xl font-bold">Bilgi Platformu</h1>
      <p className="mt-2 text-gray-600">
        Web, SEO ve yazılım üzerine kısa ve net bilgi makaleleri.
      </p>

      {makaleler.length === 0 ? (
        <p className="mt-8 text-gray-600">Henüz yayınlanmış makale yok.</p>
      ) : (
        <ul className="mt-8 space-y-6">
          {makaleler.map((m) => (
            <MakaleKarti key={m.slug} m={m} />
          ))}
        </ul>
      )}
    </main>
  );
}