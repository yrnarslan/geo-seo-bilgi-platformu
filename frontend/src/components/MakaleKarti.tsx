import Link from "next/link";
import type { MakaleListe } from "@/lib/types";

export default function MakaleKarti({ m }: { m: MakaleListe }) {
  return (
    <li className="rounded-lg border p-5">
      <p className="text-sm text-gray-500">
        {m.konu.ad} · {new Date(m.yayinTarihi).toLocaleDateString("tr-TR")} ·{" "}
        {m.okumaSuresiDk} dk okuma
      </p>
      <h2 className="mt-1 text-xl font-semibold">
        <Link href={`/makaleler/${m.slug}`} className="hover:underline">
          {m.baslik}
        </Link>
      </h2>
      <p className="mt-2 text-gray-700">{m.ozet}</p>
      <p className="mt-3 text-sm text-gray-500">
        Yazar:{" "}
        <Link href={`/yazar/${m.yazar.slug}`} className="hover:underline">
          {m.yazar.ad}
        </Link>
      </p>
    </li>
  );
}