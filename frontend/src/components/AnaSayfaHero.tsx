import Link from "next/link";

export default function AnaSayfaHero({
  populer,
}: {
  populer: { ad: string; slug: string }[];
}) {
  return (
    <section
      aria-labelledby="hero-baslik"
      className="border-b border-blue-100 bg-gradient-to-b from-blue-50 to-white"
    >
      <div className="mx-auto w-full max-w-3xl px-4 py-12 text-center sm:px-6 sm:py-16">
        <h1 id="hero-baslik" className="text-3xl font-bold sm:text-4xl">
          Teknik bilgiye hızlı ulaş.
        </h1>
        <p className="mt-3 text-slate-700">
          Web, SEO ve yazılım konularında makaleler, sözlük terimleri ve
          rehberler.
        </p>

        <form
          action="/ara"
          method="get"
          role="search"
          className="mx-auto mt-7 flex max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-blue-900/15 focus-within:ring-2 focus-within:ring-accent-400"
        >
          <label htmlFor="arama-hero" className="sr-only">
            Sitede ara
          </label>
          <input
            id="arama-hero"
            type="search"
            name="q"
            placeholder="Makale, terim veya konu ara"
            className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-base outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            className="bg-blue-700 px-6 font-semibold text-white hover:bg-blue-800"
          >
            Ara
          </button>
        </form>

        {populer.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
            <span className="text-slate-700">Popüler:</span>
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              {populer.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/sozluk/${t.slug}`}
                    className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-accent-400"
                    />
                    {t.ad}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}