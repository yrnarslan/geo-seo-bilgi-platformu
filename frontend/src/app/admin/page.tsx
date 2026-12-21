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
      <mark key={i} className="bg-yellow-200">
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

  function filtreleriTemizle() {
    setArama("");
    setAranan("");
    setDurum("");
    setBaslangic("");
    setBitis("");
    setSayfa(1);
  }

  async function sil(m: MakaleSatiri) {
    if (!window.confirm(`"${m.baslik}" makalesi silinsin mi?`)) return;
    try {
      await adminFetch<void>(`/api/admin/makaleler/${m.id}`, {
        method: "DELETE",
      });
      if (sonuc && sonuc.ogeler.length === 1 && sayfa > 1) {
        setSayfa(sayfa - 1);
      } else {
        setYenile((y) => y + 1);
      }
    } catch (err) {
      setHata(err instanceof ApiHata ? err.message : "Silinemedi.");
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Makaleler</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/makaleler/yeni"
            className="rounded bg-gray-900 px-4 py-2 text-sm text-white"
          >
            Yeni makale
          </Link>
          <button
            onClick={() => {
              cikisYap();
              router.replace("/admin/giris");
            }}
            className="rounded border px-4 py-2 text-sm"
          >
            Çıkış yap
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <input
          type="text"
          value={arama}
          onChange={(e) => setArama(e.target.value)}
          placeholder="Başlık, yazar veya konu ara..."
          aria-label="Başlık, yazar veya konu ara"
          className="w-64 rounded border px-3 py-2 text-sm"
        />
        <select
          value={durum}
          onChange={(e) => {
            setSayfa(1);
            setDurum(e.target.value);
          }}
          aria-label="Duruma göre filtrele"
          className="rounded border px-3 py-2 text-sm"
        >
          <option value="">Tüm durumlar</option>
          <option value="taslak">Taslak</option>
          <option value="yayinda">Yayında</option>
        </select>
        <label className="flex flex-col gap-1 text-xs text-gray-600">
          Güncelleme (başlangıç)
          <input
            type="date"
            value={baslangic}
            onChange={(e) => {
              setSayfa(1);
              setBaslangic(e.target.value);
            }}
            className="rounded border px-3 py-1.5 text-sm text-gray-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-gray-600">
          Güncelleme (bitiş)
          <input
            type="date"
            value={bitis}
            onChange={(e) => {
              setSayfa(1);
              setBitis(e.target.value);
            }}
            className="rounded border px-3 py-1.5 text-sm text-gray-900"
          />
        </label>
        {filtreVar && (
          <button
            type="button"
            onClick={filtreleriTemizle}
            className="rounded border px-3 py-2 text-sm"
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

      {!sonuc && !hata && <p className="mt-6">Yükleniyor...</p>}

      {sonuc && (
        <>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-gray-600">
                <tr>
                  <th className="py-2 pr-4">Başlık</th>
                  <th className="py-2 pr-4">Yazar</th>
                  <th className="py-2 pr-4">Konu</th>
                  <th className="py-2 pr-4">Durum</th>
                  <th className="py-2 pr-4">Güncelleme</th>
                  <th className="py-2">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {sonuc.ogeler.map((m) => (
                  <tr key={m.id} className="border-b align-top">
                    <td className="py-3 pr-4 font-medium">
                      <Link
                        href={`/admin/makaleler/${m.id}`}
                        className="hover:underline"
                      >
                        <Vurgula metin={m.baslik} aranan={aranan} />
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <Vurgula metin={m.yazar} aranan={aranan} />
                    </td>
                    <td className="py-3 pr-4">
                      <Vurgula metin={m.konu} aranan={aranan} />
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={
                          m.durum === "yayinda"
                            ? "rounded bg-green-100 px-2 py-0.5 text-green-800"
                            : "rounded bg-gray-100 px-2 py-0.5 text-gray-700"
                        }
                      >
                        {m.durum === "yayinda" ? "Yayında" : "Taslak"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      {new Date(m.guncellemeTarihi).toLocaleString("tr-TR")}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-3">
                        <Link
                          href={`/admin/makaleler/${m.id}`}
                          className="text-blue-700 hover:underline"
                        >
                          Düzenle
                        </Link>
                        {m.durum === "yayinda" && (
                          <a
                            href={`/makaleler/${m.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-700 hover:underline"
                          >
                            Gör
                          </a>
                        )}
                        <button
                          onClick={() => sil(m)}
                          className="text-red-700 hover:underline"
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
              <p className="py-6 text-gray-600">Makale bulunamadı.</p>
            )}
          </div>

          <div className="mt-6 flex items-center gap-4 text-sm">
            <button
              onClick={() => setSayfa(sayfa - 1)}
              disabled={sayfa <= 1}
              className="rounded border px-3 py-1 disabled:opacity-40"
            >
              Önceki
            </button>
            <span>
              Sayfa {sonuc.sayfa} / {Math.max(1, sonuc.toplamSayfa)} (
              {sonuc.toplamKayit} makale)
            </span>
            <button
              onClick={() => setSayfa(sayfa + 1)}
              disabled={sayfa >= sonuc.toplamSayfa}
              className="rounded border px-3 py-1 disabled:opacity-40"
            >
              Sonraki
            </button>
          </div>
        </>
      )}
    </main>
  );
}