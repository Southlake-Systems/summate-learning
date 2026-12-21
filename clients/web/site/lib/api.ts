const API_BASE = process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000";

type Envelope<T> = { success: boolean; data: T; message?: string };

export async function apiGet<T>(path: string, tags: string[] = [], revalidate = 300): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    next: { tags, revalidate },
  });
  if (!res.ok) {
    throw new Error(`Content API ${path} returned ${res.status}`);
  }
  const json = (await res.json()) as Envelope<T>;
  if (!json.success) throw new Error(json.message ?? `Content API ${path} failed`);
  return json.data;
}
