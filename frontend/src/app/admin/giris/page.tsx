"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { adminFetch, ApiHata, tokenKaydet } from "@/lib/admin-api";
import type { GirisYaniti } from "@/lib/admin-api";

const GIRDI =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600";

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
    <main className="mx-auto w-full max-w-md px-4 py-16">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">Admin Paneli</h1>
        <p className="mt-2 text-sm text-slate-600">
          Devam etmek için giriş yapın.
        </p>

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
              className={GIRDI}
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
              className={GIRDI}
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
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {yukleniyor ? "Giriş yapılıyor..." : "Giriş yap"}
          </button>
        </form>
      </div>
    </main>
  );
}