"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BAGLANTILAR = [
  { href: "/admin", etiket: "Makaleler" },
  { href: "/admin/etiketler", etiket: "Etiketler" },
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
    <nav
      aria-label="Admin menüsü"
      className="border-b border-slate-200 bg-white"
    >
      <div className="mx-auto flex w-full max-w-[96rem] gap-2 px-4 py-2 sm:px-6">
        {BAGLANTILAR.map((b) => (
          <Link
            key={b.href}
            href={b.href}
            aria-current={aktifMi(b.href) ? "page" : undefined}
            className={
              aktifMi(b.href)
                ? "rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800"
                : "rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            }
          >
            {b.etiket}
          </Link>
        ))}
      </div>
    </nav>
  );
}