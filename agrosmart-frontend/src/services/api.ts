const TOKEN_KEY = "auth-token";
const API_BASE = ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE || "").replace(/\/+$/, "");

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* abaikan */ } };
export const clearToken = () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* abaikan */ } };

export function assetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

interface Options { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown }

// Semua permintaan ke backend lewat sini. Di development diteruskan Vite ke http://localhost:4000
export async function api<T>(path: string, { method = "GET", body }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Tidak dapat terhubung ke server. Pastikan backend sedang berjalan.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.message ?? "Terjadi kesalahan. Coba lagi.", res.status);
  return data as T;
}
