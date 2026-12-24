"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";

type YazarSatiri = {
  id: number;
  profilAdi: string;
  slug: string;
  makaleSayisi: number;
};

const SAYFA_BOYUTU = 10;

const BTN_ANA =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800";
const BTN_IKINCIL =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";
const ALAN =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";

export default function AdminYazarListesi() {
  const router = useRouter();
  const [yazarlar, setYazarlar] = useState<YazarSatiri[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [sayfa, setSayfa] = useState(1);
  const [arama, setArama] = useState("");
  const [aranan, setAranan] = useState("");
  const [yenile, setYenile] = useState(0);
  const [silinecek, setSilinecek] = useState<YazarSatiri | null>(null);
  const [siliniyor, setSiliniyor] = useState(false);

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }

    const p = new URLSearchParams();
    if (aranan) p.set("q", aranan);

    adminFetch<YazarSatiri[]>(`/api/admin/yazarlar?${p}`)
      .then((veri) => {
        setYazarlar([...veri].sort((a, b) => b.id - a.id));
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

  const toplamKayit = yazarlar?.length ?? 0;
  const toplamSayfa = Math.max(1, Math.ceil(toplamKayit / SAYFA_BOYUTU));
  const gorunenSayfa = Math.min(sayfa, toplamSayfa);
  const gorunenler = (yazarlar ?? []).slice(
    (gorunenSayfa - 1) * SAYFA_BOYUTU,
    gorunenSayfa * SAYFA_BOYUTU
  );

  const silinemez = silinecek ? silinecek.makaleSayisi > 0 : false;

  async function silmeyiOnayla() {
    if (!silinecek) return;
    setSiliniyor(true);
    try {
      await adminFetch<void>(`/api/admin/yazarlar/${silinecek.id}`, {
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
          Yazarlar
        </h1>
        <div className="flex gap-2">
          <Link href="/admin/yazarlar/yeni" className={BTN_ANA}>
            Yeni yazar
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
          placeholder="Yazar ara..."
          aria-label="Yazar ara"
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

      {!yazarlar && !hata && (
        <p className="mt-6 text-slate-600">Yükleniyor...</p>
      )}

      {yazarlar && (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-blue-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Profil adı</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 font-semibold">Makale sayısı</th>
                  <th className="px-4 py-3 font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {gorunenler.map((y) => (
                  <tr key={y.id} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/admin/yazarlar/${y.id}`}
                        className="text-blue-900 hover:underline"
                      >
                        {y.profilAdi}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{y.slug}</td>
                    <td className="px-4 py-3">{y.makaleSayisi}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <Link
                          href={`/admin/yazarlar/${y.id}`}
                          className="font-medium text-blue-700 hover:underline"
                        >
                          Düzenle
                        </Link>
                        <button
                          onClick={() => setSilinecek(y)}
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
            {yazarlar.length === 0 && (
              <p className="px-4 py-6 text-slate-600">Yazar bulunamadı.</p>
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
              Sayfa {gorunenSayfa} / {toplamSayfa} ({toplamKayit} yazar)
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
            <h2
              id="sil-baslik"
              className={`text-lg font-semibold ${
                silinemez ? "text-red-700" : ""
              }`}
            >
              {silinemez ? "Yazar silinemez" : "Yazar silinsin mi?"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              <strong className="font-semibold">{silinecek.profilAdi}</strong>{" "}
              {silinemez
                ? `yazarının ${silinecek.makaleSayisi} makalesi olduğu için silinemez. Önce makalelerini silin veya başka bir yazara taşıyın.`
                : "yazarı kalıcı olarak silinecek. Bu işlem geri alınamaz."}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                autoFocus
                disabled={siliniyor}
                onClick={() => setSilinecek(null)}
                className={`${BTN_IKINCIL} disabled:opacity-60`}
              >
                {silinemez ? "Tamam" : "İptal"}
              </button>
              {!silinemez && (
                <button
                  type="button"
                  disabled={siliniyor}
                  onClick={silmeyiOnayla}
                  className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                >
                  {siliniyor ? "Siliniyor..." : "Sil"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}