import Link from "next/link";
import Vurgula from "@/components/Vurgula";
import type { MakaleListe } from "@/lib/types";

function tarih(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function MakaleKarti({
  m,
  baslik = "h2",
  vurgu,
}: {
  m: MakaleListe;
  baslik?: "h2" | "h3";
  vurgu?: string;
}) {
  const Baslik = baslik;

  return (
    <li className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
        <Link
          href={`/konular/${m.konu.slug}`}
          className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-800 hover:bg-blue-100"
        >
          {m.konu.ad}
        </Link>
        <time dateTime={m.yayinTarihi}>{tarih(m.yayinTarihi)}</time>
        <span aria-hidden="true">·</span>
        <span>{m.okumaSuresiDk} dk okuma</span>
      </div>

      <Baslik className="mt-3 text-lg font-semibold leading-snug text-blue-900">
        <Link href={`/makaleler/${m.slug}`} className="hover:underline">
          <Vurgula metin={m.baslik} sorgu={vurgu} />
        </Link>
      </Baslik>

      <p className="mt-2 flex-1 text-sm leading-6 text-slate-700">
        <Vurgula metin={m.ozet} sorgu={vurgu} />
      </p>

      <p className="mt-4 text-sm text-slate-600">
        Yazar:{" "}
        <Link
          href={`/yazarlar/${m.yazar.slug}`}
          className="font-medium text-blue-800 hover:underline"
        >
          <Vurgula metin={m.yazar.ad} sorgu={vurgu} />
        </Link>
      </p>
    </li>
  );
}