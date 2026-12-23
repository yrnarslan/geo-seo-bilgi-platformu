import type { ReactNode } from "react";

// büyük/küçük harf, Türkçe İ/ı fark etmez.
const HARITA: Record<string, string> = {
  ç: "c", Ç: "c",
  ğ: "g", Ğ: "g",
  ı: "i", I: "i", İ: "i",
  ö: "o", Ö: "o",
  ş: "s", Ş: "s",
  ü: "u", Ü: "u",
};

function sadelestir(s: string) {
  let r = "";
  for (let k = 0; k < s.length; k++) {
    const ch = s[k];
    const m = HARITA[ch];
    if (m) {
      r += m;
      continue;
    }
    const l = ch.toLowerCase();
    r += l.length === 1 ? l : ch;
  }
  return r;
}

export default function Vurgula({
  metin,
  sorgu,
}: {
  metin: string;
  sorgu?: string;
}) {
  const q = (sorgu ?? "").trim();
  if (!q) return <>{metin}</>;

  const sadeMetin = sadelestir(metin);
  const sadeSorgu = sadelestir(q);

  let i = sadeMetin.indexOf(sadeSorgu);
  if (i === -1) return <>{metin}</>;

  const parcalar: ReactNode[] = [];
  let son = 0;
  let anahtar = 0;

  while (i !== -1) {
    if (i > son) parcalar.push(metin.slice(son, i));
    parcalar.push(
      <mark
        key={anahtar++}
        className="rounded bg-accent-200 px-0.5 text-inherit"
      >
        {metin.slice(i, i + sadeSorgu.length)}
      </mark>,
    );
    son = i + sadeSorgu.length;
    i = sadeMetin.indexOf(sadeSorgu, son);
  }

  if (son < metin.length) parcalar.push(metin.slice(son));

  return <>{parcalar}</>;
}