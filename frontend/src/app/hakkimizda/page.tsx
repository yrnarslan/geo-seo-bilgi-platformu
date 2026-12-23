import type { Metadata } from "next";
import { SITE_ADI, SITE_URL } from "@/lib/site";

const ILETISIM_EPOSTA = "arslanyaren344@gmail.com";

const ACIKLAMA = `${SITE_ADI} hakkında: amacımız, misyonumuz ve vizyonumuz.`;

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: ACIKLAMA,
  alternates: { canonical: "/hakkimizda" },
  openGraph: {
    title: `Hakkımızda | ${SITE_ADI}`,
    description: ACIKLAMA,
    url: "/hakkimizda",
    type: "website",
  },
};

const KART = "rounded-xl border border-slate-200 bg-white p-6 shadow-sm";

export default function HakkimizdaSayfasi() {
  const hakkinda = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Hakkımızda",
    url: `${SITE_URL}/hakkimizda`,
    isPartOf: { "@type": "WebSite", name: SITE_ADI, url: SITE_URL },
  };

  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(hakkinda).replace(/</g, "\\u003c"),
        }}
      />

      <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
        Hakkımızda
      </h1>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <section aria-labelledby="amac" className={KART}>
          <h2 id="amac" className="text-xl font-bold">
            Amacımız
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            {SITE_ADI}, web, SEO ve yazılım konularındaki teknik bilgiyi kısa,
            net ve anlaşılır bir dille herkese ulaştırmayı amaçlar. İçerikler,
            hem okuyucuların hem de arama motorları ile yapay zekâ
            sistemlerinin doğru anlayabileceği şekilde yapılandırılmış veriyle
            yayınlanır.
          </p>
        </section>

        <section aria-labelledby="misyon" className={KART}>
          <h2 id="misyon" className="text-xl font-bold">
            Misyonumuz
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            Karmaşık teknik kavramları örnekleriyle birlikte sade bir
            Türkçeyle anlatmak ve her makalenin tek bir soruya net cevap
            vermesini sağlamak.
          </p>
        </section>

        <section aria-labelledby="vizyon" className={KART}>
          <h2 id="vizyon" className="text-xl font-bold">
            Vizyonumuz
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            Türkçe teknik içerikte hızlı, erişilebilir ve güvenilir başvuru
            kaynaklarından biri olmak.
          </p>
        </section>
      </div>

      <section
        id="iletisim"
        aria-labelledby="iletisim-baslik"
        className="mt-8 flex scroll-mt-24 flex-col gap-4 rounded-xl border border-blue-100 bg-blue-50 p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 id="iletisim-baslik" className="text-xl font-bold">
            İletişim
          </h2>
          <p className="mt-2 text-slate-700">
            Soru, öneri ve düzeltme bildirimleri için bize ulaşabilirsin.
          </p>
        </div>
        {ILETISIM_EPOSTA && (
          <a
            href={`mailto:${ILETISIM_EPOSTA}`}
            className="inline-block whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-center font-medium text-white hover:bg-blue-800"
          >
            {ILETISIM_EPOSTA}
          </a>
        )}
      </section>
    </main>
  );
}