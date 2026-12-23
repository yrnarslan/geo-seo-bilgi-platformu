"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { adminFetch, ApiHata, cikisYap, tokenAl } from "@/lib/admin-api";
import type { SayfaliSonuc } from "@/lib/types";

type MakaleSatiri = {
  id: number;
  baslik: string;
  slug: string;
  yazar: string;
  konu: string;
  durum: string;
  guncellemeTarihi: string;
};

const BTN_ANA =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800";
const BTN_IKINCIL =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";
const ALAN =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";

function Vurgula({ metin, aranan }: { metin: string; aranan: string }) {
  if (!aranan) return <>{metin}</>;

  const kucuk = metin.toLocaleLowerCase("tr-TR");
  const aranacak = aranan.toLocaleLowerCase("tr-TR");
  const parcalar: ReactNode[] = [];
  let son = 0;
  let i = kucuk.indexOf(aranacak, son);

  while (i !== -1) {
    if (i > son) parcalar.push(metin.slice(son, i));
    parcalar.push(
      <mark key={i} className="rounded bg-accent-200 px-0.5 text-inherit">
        {metin.slice(i, i + aranacak.length)}
      </mark>
    );
    son = i + aranacak.length;
    i = kucuk.indexOf(aranacak, son);
  }
  parcalar.push(metin.slice(son));

  return <>{parcalar}</>;
}

export default function AdminMakaleListesi() {
  const router = useRouter();
  const [sonuc, setSonuc] = useState<SayfaliSonuc<MakaleSatiri> | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [sayfa, setSayfa] = useState(1);
  const [arama, setArama] = useState("");
  const [aranan, setAranan] = useState("");
  const [durum, setDurum] = useState("");
  const [baslangic, setBaslangic] = useState("");
  const [bitis, setBitis] = useState("");
  const [yenile, setYenile] = useState(0);
  const [silinecek, setSilinecek] = useState<MakaleSatiri | null>(null);
  const [siliniyor, setSiliniyor] = useState(false);

  const filtreVar = Boolean(arama || durum || baslangic || bitis);

  useEffect(() => {
    if (!tokenAl()) {
      router.replace("/admin/giris");
      return;
    }

    const p = new URLSearchParams({
      sayfa: String(sayfa),
      sayfaBoyutu: "10",
    });
    if (aranan) p.set("q", aranan);
    if (durum) p.set("durum", durum);
    if (baslangic) p.set("guncellemeBaslangic", baslangic);
    if (bitis) p.set("guncellemeBitis", bitis);

    adminFetch<SayfaliSonuc<MakaleSatiri>>(`/api/admin/makaleler?${p}`)
      .then((veri) => {
        setSonuc(veri);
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
  }, [sayfa, aranan, durum, baslangic, bitis, yenile, router]);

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

  function filtreleriTemizle() {
    setArama("");
    setAranan("");
    setDurum("");
    setBaslangic("");
    setBitis("");
    setSayfa(1);
  }

  async function silmeyiOnayla() {
    if (!silinecek) return;
    setSiliniyor(true);
    try {
      await adminFetch<void>(`/api/admin/makaleler/${silinecek.id}`, {
        method: "DELETE",
      });
      if (sonuc && sonuc.ogeler.length === 1 && sayfa > 1) {
        setSayfa(sayfa - 1);
      } else {
        setYenile((y) => y + 1);
      }
    } catch (err) {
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
          Makaleler
        </h1>
        <div className="flex gap-2">
          <Link href="/admin/makaleler/yeni" className={BTN_ANA}>
            Yeni makale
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
          placeholder="Başlık, yazar veya konu ara..."
          aria-label="Başlık, yazar veya konu ara"
          className={`w-64 ${ALAN}`}
        />
        <select
          value={durum}
          onChange={(e) => {
            setSayfa(1);
            setDurum(e.target.value);
          }}
          aria-label="Duruma göre filtrele"
          className={ALAN}
        >
          <option value="">Tüm durumlar</option>
          <option value="taslak">Taslak</option>
          <option value="yayinda">Yayında</option>
        </select>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          Güncelleme (başlangıç)
          <input
            type="date"
            value={baslangic}
            onChange={(e) => {
              setSayfa(1);
              setBaslangic(e.target.value);
            }}
            className={`${ALAN} text-slate-900`}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          Güncelleme (bitiş)
          <input
            type="date"
            value={bitis}
            onChange={(e) => {
              setSayfa(1);
              setBitis(e.target.value);
            }}
            className={`${ALAN} text-slate-900`}
          />
        </label>
        {filtreVar && (
          <button
            type="button"
            onClick={filtreleriTemizle}
            className={BTN_IKINCIL}
          >
            Filtreleri temizle
          </button>
        )}
      </div>

      {hata && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {hata}
        </p>
      )}

      {!sonuc && !hata && <p className="mt-6 text-slate-600">Yükleniyor...</p>}

      {sonuc && (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-blue-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Başlık</th>
                  <th className="px-4 py-3 font-semibold">Yazar</th>
                  <th className="px-4 py-3 font-semibold">Konu</th>
                  <th className="px-4 py-3 font-semibold">Durum</th>
                  <th className="px-4 py-3 font-semibold">Güncelleme</th>
                  <th className="px-4 py-3 font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {sonuc.ogeler.map((m) => (
                  <tr key={m.id} className="border-t border-slate-200 align-top">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/admin/makaleler/${m.id}`}
                        className="text-blue-900 hover:underline"
                      >
                        <Vurgula metin={m.baslik} aranan={aranan} />
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Vurgula metin={m.yazar} aranan={aranan} />
                    </td>
                    <td className="px-4 py-3">
                      <Vurgula metin={m.konu} aranan={aranan} />
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          m.durum === "yayinda"
                            ? "rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800"
                            : "rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700"
                        }
                      >
                        {m.durum === "yayinda" ? "Yayında" : "Taslak"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(m.guncellemeTarihi).toLocaleString("tr-TR")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <Link
                          href={`/admin/makaleler/${m.id}`}
                          className="font-medium text-blue-700 hover:underline"
                        >
                          Düzenle
                        </Link>
                        {m.durum === "yayinda" && (
                          <a
                            href={`/makaleler/${m.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-blue-700 hover:underline"
                          >
                            Gör
                          </a>
                        )}
                        <button
                          onClick={() => setSilinecek(m)}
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
            {sonuc.ogeler.length === 0 && (
              <p className="px-4 py-6 text-slate-600">Makale bulunamadı.</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
            <button
              onClick={() => setSayfa(sayfa - 1)}
              disabled={sayfa <= 1}
              className={`${BTN_IKINCIL} disabled:opacity-40`}
            >
              Önceki
            </button>
            <span className="text-slate-700">
              Sayfa {sonuc.sayfa} / {Math.max(1, sonuc.toplamSayfa)} (
              {sonuc.toplamKayit} makale)
            </span>
            <button
              onClick={() => setSayfa(sayfa + 1)}
              disabled={sayfa >= sonuc.toplamSayfa}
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
              Makale silinsin mi?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              <strong className="font-semibold">{silinecek.baslik}</strong>{" "}
              makalesi kalıcı olarak silinecek. Bu işlem geri alınamaz.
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