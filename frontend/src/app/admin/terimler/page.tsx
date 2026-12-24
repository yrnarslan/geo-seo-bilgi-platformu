"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type TerimSatiri = {
  id: number;
  ad: string;
  slug: string;
  kisaTanim: string;
  makaleSayisi: number;
};

const SAYFA_BOYUTU = 10;

const BTN_ANA =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800";
const BTN_IKINCIL =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";
const ALAN =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";

export default function AdminTerimListesi() {
  const router = useRouter();
  const [terimler, setTerimler] = useState<TerimSatiri[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [sayfa, setSayfa] = useState(1);
  const [arama, setArama] = useState("");
  const [aranan, setAranan] = useState("");
  const [yenile, setYenile] = useState(0);
  const [silinecek, setSilinecek] = useState<TerimSatiri | null>(null);
  const [siliniyor, setSiliniyor] = useState(false);

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }

    const p = new URLSearchParams();
    if (aranan) p.set("q", aranan);

    adminFetch<TerimSatiri[]>(`/api/admin/terimler?${p}`)
      .then((veri) => {
        setTerimler([...veri].sort((a, b) => b.id - a.id));
        setHata(null);
      })
      .catch((err) => {
        if (err instanceof ApiHata && err.durum === 401) {
          cikisYap();
          router.replace("/admin/giris");
          return;
        }
        setHata(
          err instanceof ApiHata ? err.message : "Sunucuya ulaşılamadı."
        );
      });
  }, [aranan, yenile, router]);

  useEffect(() => {
    const t = setTimeout(() => {
      setAranan(arama.trim());
      setSayfa(1);
    }, 300);
    return () => clearTimeout(t);
  }, [arama]);

  useEffect(() => {
    if (!silinecek) return;
    function tusaBasildi(e: KeyboardEvent) {
      if (e.key === "Escape" && !siliniyor) setSilinecek(null);
    }
    window.addEventListener("keydown", tusaBasildi);
    return () => window.removeEventListener("keydown", tusaBasildi);
  }, [silinecek, siliniyor]);

  const toplamKayit = terimler?.length ?? 0;
  const toplamSayfa = Math.max(1, Math.ceil(toplamKayit / SAYFA_BOYUTU));
  const gorunenSayfa = Math.min(sayfa, toplamSayfa);
  const gorunenler = (terimler ?? []).slice(
    (gorunenSayfa - 1) * SAYFA_BOYUTU,
    gorunenSayfa * SAYFA_BOYUTU
  );

  async function silmeyiOnayla() {
    if (!silinecek) return;
    setSiliniyor(true);
    try {
      await adminFetch<void>(`/api/admin/terimler/${silinecek.id}`, {
        method: "DELETE",
      });
      if (gorunenler.length === 1 && gorunenSayfa > 1) {
        setSayfa(gorunenSayfa - 1);
      }
      setYenile((y) => y + 1);
    } catch (err) {
      if (err instanceof ApiHata && err.durum === 401) {
        cikisYap();
        router.replace("/admin/giris");
        return;
      }
      setHata(err instanceof ApiHata ? err.message : "Silinemedi.");
    } finally {
      setSiliniyor(false);
      setSilinecek(null);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="border-l-4 border-accent-400 pl-3 text-2xl font-bold sm:text-3xl">
          Terimler
        </h1>
        <div className="flex gap-2">
          <Link href="/admin/terimler/yeni" className={BTN_ANA}>
            Yeni terim
          </Link>
          <button
            onClick={() => {
              cikisYap();
              router.replace("/admin/giris");
            }}
            className={BTN_IKINCIL}
          >
            Çıkış yap
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          type="text"
          value={arama}
          onChange={(e) => setArama(e.target.value)}
          placeholder="Terim veya tanım ara..."
          aria-label="Terim veya tanım ara"
          className={`w-64 ${ALAN}`}
        />
        {arama && (
          <button
            type="button"
            onClick={() => {
              setArama("");
              setAranan("");
              setSayfa(1);
            }}
            className={BTN_IKINCIL}
          >
            Aramayı temizle
          </button>
        )}
      </div>

      {hata && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {hata}
        </p>
      )}

      {!terimler && !hata && (
        <p className="mt-6 text-slate-600">Yükleniyor...</p>
      )}

      {terimler && (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-blue-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Ad</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 font-semibold">Kısa tanım</th>
                  <th className="px-4 py-3 font-semibold">Makale sayısı</th>
                  <th className="px-4 py-3 font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {gorunenler.map((t) => (
                  <tr key={t.id} className="border-t border-slate-200 align-top">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/admin/terimler/${t.id}`}
                        className="text-blue-900 hover:underline"
                      >
                        {t.ad}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.slug}</td>
                    <td className="max-w-xl px-4 py-3 text-slate-700">
                      <span className="line-clamp-2">{t.kisaTanim}</span>
                    </td>
                    <td className="px-4 py-3">{t.makaleSayisi}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <Link
                          href={`/admin/terimler/${t.id}`}
                          className="font-medium text-blue-700 hover:underline"
                        >
                          Düzenle
                        </Link>
                        <button
                          onClick={() => setSilinecek(t)}
                          className="font-medium text-red-700 hover:underline"
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {terimler.length === 0 && (
              <p className="px-4 py-6 text-slate-600">Terim bulunamadı.</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
            <button
              onClick={() => setSayfa(gorunenSayfa - 1)}
              disabled={gorunenSayfa <= 1}
              className={`${BTN_IKINCIL} disabled:opacity-40`}
            >
              Önceki
            </button>
            <span className="text-slate-700">
              Sayfa {gorunenSayfa} / {toplamSayfa} ({toplamKayit} terim)
            </span>
            <button
              onClick={() => setSayfa(gorunenSayfa + 1)}
              disabled={gorunenSayfa >= toplamSayfa}
              className={`${BTN_IKINCIL} disabled:opacity-40`}
            >
              Sonraki
            </button>
          </div>
        </>
      )}

      {silinecek && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
          onClick={() => {
            if (!siliniyor) setSilinecek(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sil-baslik"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="sil-baslik" className="text-lg font-semibold">
              Terim silinsin mi?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              <strong className="font-semibold">{silinecek.ad}</strong>{" "}
              terimi kalıcı olarak silinecek.
              {silinecek.makaleSayisi > 0 &&
                ` Bu terim ${silinecek.makaleSayisi} makalede kullanılıyor, makalelerden de kaldırılacak.`}{" "}
              Bu işlem geri alınamaz.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                autoFocus
                disabled={siliniyor}
                onClick={() => setSilinecek(null)}
                className={`${BTN_IKINCIL} disabled:opacity-60`}
              >
                İptal
              </button>
              <button
                type="button"
                disabled={siliniyor}
                onClick={silmeyiOnayla}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
              >
                {siliniyor ? "Siliniyor..." : "Sil"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}