const API_URL = process.env.NEXT_PUBLIC_API_URL!;

type ApiOptions = {
  revalidate?: number;
  tags?: string[];
};

export async function apiGet<T>(
  path: string,
  options: ApiOptions = {}
): Promise<T | null> {
  const { revalidate = 60, tags } = options;

  const res = await fetch(`${API_URL}${path}`, {
    next: { revalidate, tags },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API hatası ${res.status}: ${path}`);

  return (await res.json()) as T;
}