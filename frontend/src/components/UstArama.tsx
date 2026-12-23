"use client";

import { usePathname } from "next/navigation";
import AramaKutusu from "@/components/AramaKutusu";

export default function UstArama({ className = "" }: { className?: string }) {
  const yol = usePathname();

  // Ana sayfada tekrar olmasın diye
  if (yol === "/") return null;

  return <AramaKutusu id="arama-ust" className={className} />;
}