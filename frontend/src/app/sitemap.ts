import type { MetadataRoute } from "next";
import { apiGet } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

type SitemapOge = { slug: string; guncellemeTarihi: string };

type SitemapVeri = {
  makaleler: SitemapOge[];
  konular: SitemapOge[];
  terimler: SitemapOge[];
  yazarlar: SitemapOge[];
  etiketler: SitemapOge[];
};

// İçerikten bağımsız, sabit sayfalar
const SABIT_SAYFALAR: { yol: string; priority: number }[] = [
  { yol: "/sozluk", priority: 0.7 },
  { yol: "/makaleler", priority: 0.8 },
  { yol: "/konular", priority: 0.7 },
  { yol: "/etiketler", priority: 0.5 },
  { yol: "/yazarlar", priority: 0.5 },
  { yol: "/hakkimizda", priority: 0.3 },
];

function girdiler(
  liste: SitemapOge[],
  yol: string,
  priority: number
): MetadataRoute.Sitemap {
  return liste.map((o) => ({
    url: `${SITE_URL}/${yol}/${o.slug}`,
    lastModified: new Date(o.guncellemeTarihi),
    priority,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let veri: SitemapVeri | null = null;
  try {
    veri = await apiGet<SitemapVeri>("/api/sitemap", {
      revalidate: 60,
      tags: ["sitemap", "makaleler"],
    });
  } catch {
    veri = null;
  }

  const sabit: MetadataRoute.Sitemap = SABIT_SAYFALAR.map((s) => ({
    url: `${SITE_URL}${s.yol}`,
    priority: s.priority,
  }));

  if (!veri) return [{ url: SITE_URL, priority: 1 }, ...sabit];

  const zamanlar = [...veri.makaleler, ...veri.terimler].map((o) =>
    new Date(o.guncellemeTarihi).getTime()
  );
  const enSon = zamanlar.length ? new Date(Math.max(...zamanlar)) : undefined;

  return [
    { url: SITE_URL, lastModified: enSon, priority: 1 },
    ...SABIT_SAYFALAR.map((s) => ({
      url: `${SITE_URL}${s.yol}`,
      lastModified: s.yol === "/hakkimizda" ? undefined : enSon,
      priority: s.priority,
    })),
    ...girdiler(veri.makaleler, "makaleler", 0.8),
    ...girdiler(veri.konular, "konular", 0.6),
    ...girdiler(veri.terimler, "sozluk", 0.6),
    ...girdiler(veri.yazarlar, "yazarlar", 0.4),
    ...girdiler(veri.etiketler, "etiketler", 0.4),
  ];
}