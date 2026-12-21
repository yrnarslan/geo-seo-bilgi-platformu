const API_URL = process.env.NEXT_PUBLIC_API_URL!;
const TOKEN_KEY = "admin_token";

export type GirisYaniti = {
  token: string;
  bitisTarihi: string;
  email: string;
  rol: string;
};

type HataGovdesi = {
  message?: string;
  title?: string;
  errors?: Record<string, string[]>;
};

export class ApiHata extends Error {
  durum: number;
  constructor(durum: number, mesaj: string) {
    super(mesaj);
    this.durum = durum;
  }
}

export function tokenAl(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function tokenKaydet(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function cikisYap() {
  localStorage.removeItem(TOKEN_KEY);
}

function hataMesaji(govde: HataGovdesi | null): string {
  if (govde?.message) return govde.message;
  if (govde?.errors) {
    const ilk = Object.values(govde.errors).flat()[0];
    if (ilk) return ilk;
  }
  return govde?.title ?? "İstek başarısız oldu.";
}

export async function adminFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token = tokenAl();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  if (res.status === 204) return undefined as T;

  const govde = (await res.json().catch(() => null)) as T | HataGovdesi | null;

  if (!res.ok) {
    throw new ApiHata(res.status, hataMesaji(govde as HataGovdesi | null));
  }
  return govde as T;
}