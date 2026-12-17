import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as authService from "../services/authService";
import type { AuthUser } from "../types";

interface AuthValue {
  user: AuthUser | null;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  loginWithGoogle: (credential: string) => Promise<AuthUser>;
  register: (d: Parameters<typeof authService.register>[0]) => Promise<AuthUser>;
  updateProfile: (d: Parameters<typeof authService.updateProfile>[0]) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(authService.getSession);

  // Saat aplikasi dibuka, pastikan token masih berlaku
  useEffect(() => {
    if (!authService.getSession()) return;
    authService.refreshSession().then(setUser);
  }, []);

  const value: AuthValue = {
    user,
    login: async (identifier, password) => {
      const u = await authService.login(identifier, password);
      setUser(u);
      return u;
    },
    loginWithGoogle: async (credential) => {
      const u = await authService.loginWithGoogle(credential);
      setUser(u);
      return u;
    },
    register: async (d) => {
      const u = await authService.register(d);
      setUser(u);
      return u;
    },
    updateProfile: async (d) => {
      const u = await authService.updateProfile(d);
      setUser(u);
      return u;
    },
    logout: () => {
      authService.logout();
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
