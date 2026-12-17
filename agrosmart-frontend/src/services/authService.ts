import type { AuthUser } from "../types";
import { api, ApiError, clearToken, getToken, setToken } from "./api";

const SESSION_KEY = "auth-session";
const roleLabel = (r: AuthUser["role"]) => (r === "pengurus" ? "Pengurus KWT Dewi Sri" : "Anggota KWT Dewi Sri");

function saveUser(user: AuthUser) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    // Samakan dengan data profil yang dipakai halaman Akun & sapaan Beranda
    localStorage.setItem("profile", JSON.stringify({ name: user.name, role: user.bio || roleLabel(user.role) }));
  } catch { /* abaikan */ }
}

function startSession(user: AuthUser, token: string): AuthUser {
  setToken(token);
  saveUser(user);
  return user;
}

export function getSession(): AuthUser | null {
  if (!getToken()) return null;
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null"); } catch { return null; }
}

let configPromise: Promise<{ googleClientId: string | null }> | null = null;
export function getAuthConfig() {
  if (!configPromise) {
    configPromise = api<{ googleClientId: string | null }>("/auth/config").catch(() => ({
      googleClientId: null,
    }));
  }
  return configPromise;
}

export async function login(identifier: string, password: string): Promise<AuthUser> {
  const r = await api<{ user: AuthUser; token: string }>("/auth/login", {
    method: "POST",
    body: { identifier, password },
  });
  return startSession(r.user, r.token);
}

export async function loginWithGoogle(credential: string): Promise<AuthUser> {
  const r = await api<{ user: AuthUser; token: string }>("/auth/google", {
    method: "POST",
    body: { credential },
  });
  return startSession(r.user, r.token);
}

export async function register(d: {
  name: string;
  email?: string;
  phone?: string;
  password: string;
  inviteCode?: string;
}): Promise<AuthUser> {
  const r = await api<{ user: AuthUser; token: string }>("/auth/register", { method: "POST", body: d });
  return startSession(r.user, r.token);
}

export async function updateProfile(d: {
  name: string;
  bio?: string;
  phone?: string;
  avatarUrl?: string | null;
}): Promise<AuthUser> {
  const r = await api<{ user: AuthUser }>("/auth/me", { method: "PATCH", body: d });
  saveUser(r.user);
  return r.user;
}

export function logout() {
  clearToken();
  try { localStorage.removeItem(SESSION_KEY); } catch { /* abaikan */ }
}

// Memeriksa token ke server saat aplikasi dibuka. Token kedaluwarsa = otomatis keluar.
export async function refreshSession(): Promise<AuthUser | null> {
  if (!getToken()) return null;
  try {
    const r = await api<{ user: AuthUser }>("/auth/me");
    saveUser(r.user);
    return r.user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) { logout(); return null; }
    return getSession(); // server mati/offline: tetap pakai data tersimpan
  }
}
