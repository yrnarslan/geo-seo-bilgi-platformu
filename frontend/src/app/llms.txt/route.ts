import { apiGet } from "@/lib/api";
import { SITE_ADI, SITE_URL } from "@/lib/site";
import type { Konu, MakaleListe, SayfaliSonuc, Terim } from "@/lib/types";

export const revalidate = 60;

function tekSatir(s: string | null | undefined) {
  return (s ?? "").replace(/\s+/g, " ").trim();
}

async function tumMakaleler(): Promise<MakaleListe[]> {
  const hepsi: MakaleListe[] = [];
  let sayfa = 1;
  let toplamSayfa = 1;
  do {
    const sonuc = await apiGet<SayfaliSonuc<MakaleListe>>(
      `/api/makaleler?sayfa=${sayfa}&sayfaBoyutu=20`,
      { tags: ["makaleler"] }
    );
    if (!sonuc) break;
    hepsi.push(...sonuc.ogeler);
    toplamSayfa = sonuc.toplamSayfa;
    sayfa++;
  } while (sayfa <= toplamSayfa);
  return hepsi;
}

export async function GET() {
  try {
    const [konular, terimler, makaleler] = await Promise.all([
      apiGet<Konu[]>("/api/konular", { tags: ["konular"] }),
      apiGet<Terim[]>("/api/terimler", { tags: ["terimler"] }),
      tumMakaleler(),
    ]);

    const satirlar: string[] = [
      `# ${SITE_ADI}`,
      "",
      `> ${SITE_ADI}: web, SEO ve yazılım üzerine kısa ve net bilgi makaleleri, sıkça sorulan sorular ve terim sözlüğü. İçerikler Türkçedir.`,
      "",
      "## Konular",
      ...(konular ?? []).map(
        (k) =>
          `- [${k.ad}](${SITE_URL}/konular/${k.slug})${
            k.aciklama ? `: ${tekSatir(k.aciklama)}` : ""
          }`
      ),
      "",
      "## Makaleler",
      ...makaleler.map(
        (m) =>
          `- [${tekSatir(m.baslik)}](${SITE_URL}/makaleler/${m.slug}): ${tekSatir(m.ozet)}`
      ),
      "",
      "## Sözlük",
      ...(terimler ?? []).map(
        (t) =>
          `- [${t.ad}](${SITE_URL}/sozluk/${t.slug}): ${tekSatir(t.kisaTanim)}`
      ),
      "",
      "## Diğer",
      `- [Sitemap](${SITE_URL}/sitemap.xml): Tüm sayfaların listesi`,
      "",
    ];

    return new Response(satirlar.join("\n"), {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch {
    return new Response("llms.txt şu an üretilemiyor.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}