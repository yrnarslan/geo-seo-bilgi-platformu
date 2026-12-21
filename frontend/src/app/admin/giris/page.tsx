"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { adminFetch, ApiHata, tokenKaydet } from "@/lib/admin-api";
import type { GirisYaniti } from "@/lib/admin-api";

export default function GirisPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHata(null);
    setYukleniyor(true);
    try {
      const yanit = await adminFetch<GirisYaniti>("/api/auth/giris", {
        method: "POST",
        body: JSON.stringify({ email, sifre }),
      });
      tokenKaydet(yanit.token);
      router.push("/admin");
    } catch (err) {
      setHata(
        err instanceof ApiHata
          ? err.message
          : "Sunucuya ulaşılamadı. Backend çalışıyor mu?"
      );
    } finally {
      setYukleniyor(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Yönetim Paneli</h1>
      <p className="mt-1 text-sm text-gray-600">Devam etmek için giriş yapın.</p>

      <form onSubmit={gonder} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            E-posta
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="sifre" className="block text-sm font-medium">
            Şifre
          </label>
          <input
            id="sifre"
            type="password"
            required
            autoComplete="current-password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </div>

        {hata && (
          <p role="alert" className="text-sm text-red-700">
            {hata}
          </p>
        )}

        <button
          type="submit"
          disabled={yukleniyor}
          className="w-full rounded bg-gray-900 px-4 py-2 text-white disabled:opacity-60"
        >
          {yukleniyor ? "Giriş yapılıyor..." : "Giriş yap"}
        </button>
      </form>
    </main>
  );
}