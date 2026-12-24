"use client";

import { usePathname } from "next/navigation";
import AramaKutusu from "@/components/AramaKutusu";

export default function UstArama({ className = "" }: { className?: string }) {
  const yol = usePathname() ?? "";

  // Ana sayfada ve admin panelinde tekrar olmasın diye
  if (yol === "/" || yol.startsWith("/admin")) return null;

  return <AramaKutusu id="arama-ust" className={className} />;
}