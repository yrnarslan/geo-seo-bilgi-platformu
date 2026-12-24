"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BAGLANTILAR = [
  { href: "/admin", etiket: "Makaleler" },
  { href: "/admin/konular", etiket: "Konular" },
  { href: "/admin/terimler", etiket: "Terimler" },
  { href: "/admin/etiketler", etiket: "Etiketler" },
  { href: "/admin/yazarlar", etiket: "Yazarlar" },
];

export default function AdminMenu() {
  const yol = usePathname() ?? "";

  if (yol.startsWith("/admin/giris")) return null;

  function aktifMi(href: string) {
    if (href === "/admin") {
      return yol === "/admin" || yol.startsWith("/admin/makaleler");
    }
    return yol.startsWith(href);
  }

  return (
    <nav aria-label="Admin menüsü" className="bg-slate-50">
      <div className="mx-auto w-full max-w-[96rem] px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap gap-x-6 gap-y-1 border-b border-slate-300">
          {BAGLANTILAR.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              aria-current={aktifMi(b.href) ? "page" : undefined}
              className={
                aktifMi(b.href)
                  ? "-mb-px border-b-2 border-blue-700 pb-2 text-sm font-semibold text-blue-800"
                  : "-mb-px border-b-2 border-transparent pb-2 text-sm font-medium text-slate-600 hover:border-slate-400 hover:text-slate-900"
              }
            >
              {b.etiket}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}