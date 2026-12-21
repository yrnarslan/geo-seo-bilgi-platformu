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

  if (!veri) return [{ url: SITE_URL, priority: 1 }];

  const zamanlar = [...veri.makaleler, ...veri.terimler].map((o) =>
    new Date(o.guncellemeTarihi).getTime()
  );
  const enSon = zamanlar.length ? new Date(Math.max(...zamanlar)) : undefined;

  return [
    { url: SITE_URL, lastModified: enSon, priority: 1 },
    { url: `${SITE_URL}/sozluk`, lastModified: enSon, priority: 0.7 },
    ...girdiler(veri.makaleler, "makaleler", 0.8),
    ...girdiler(veri.konular, "konu", 0.6),
    ...girdiler(veri.terimler, "sozluk", 0.6),
    ...girdiler(veri.yazarlar, "yazar", 0.4),
    ...girdiler(veri.etiketler, "etiket", 0.4),
  ];
}