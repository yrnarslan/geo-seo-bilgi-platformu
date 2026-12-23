"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { tokenAl } from "@/lib/admin-api";

const GIRIS_YOLU = "/admin/giris";

export default function AdminKoruma({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [hazirYol, setHazirYol] = useState<string | null>(null);

  useEffect(() => {
    if (pathname === GIRIS_YOLU || tokenAl()) {
      setHazirYol(pathname);
      return;
    }
    router.replace(GIRIS_YOLU);
  }, [pathname, router]);

  if (hazirYol !== pathname) {
    return (
      <p className="mx-auto w-full max-w-[96rem] px-4 py-10 text-slate-600 sm:px-6">
        Yükleniyor…
      </p>
    );
  }

  return <>{children}</>;
}