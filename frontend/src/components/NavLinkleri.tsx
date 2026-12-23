"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/", ad: "Ana Sayfa" },
  { href: "/konular", ad: "Konular" },
  { href: "/makaleler", ad: "Makaleler" },
  { href: "/sozluk", ad: "Sözlük" },
  { href: "/etiketler", ad: "Etiketler" },
  { href: "/yazarlar", ad: "Yazarlar" },
  { href: "/hakkimizda", ad: "Hakkımızda" },
];

export default function NavLinkleri({ dikey = false }: { dikey?: boolean }) {
  const yol = usePathname();

  return (
    <ul className={dikey ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      {MENU.map((m) => {
        const aktif =
          m.href === "/"
            ? yol === "/"
            : yol === m.href || yol.startsWith(m.href + "/");
        return (
          <li key={m.href}>
            <Link
              href={m.href}
              aria-current={aktif ? "page" : undefined}
              className={`block rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                aktif
                  ? "bg-blue-700 text-white"
                  : "text-slate-700 hover:bg-blue-100 hover:text-blue-900"
              }`}
            >
              {m.ad}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}