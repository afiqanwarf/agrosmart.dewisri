import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import {
  dismissNotification,
  fetchNotifications,
  markNotificationsRead,
} from "../services/notificationService";
import type { AppNotification } from "../types";

interface NotificationValue {
  items: AppNotification[];
  unreadCount: number;
  updatedAt: string | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  markRead: (keys: string[]) => Promise<void>;
  markAllRead: () => Promise<void>;
  dismiss: (key: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchNotifications();
      setItems(res.items);
      setUpdatedAt(res.updatedAt);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat notifikasi.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [user, refresh]);

  const markRead = useCallback(async (keys: string[]) => {
    if (keys.length === 0) return;
    const set = new Set(keys);
    setItems((cur) => cur.map((n) => (set.has(n.key) ? { ...n, unread: false } : n)));
    try {
      await markNotificationsRead(keys);
    } catch {
      refresh();
    }
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    const keys = items.filter((n) => n.unread).map((n) => n.key);
    if (keys.length === 0) return;
    await markRead(keys);
  }, [items, markRead]);

  const dismiss = useCallback(async (key: string) => {
    setItems((cur) => cur.filter((n) => n.key !== key));
    try {
      await dismissNotification(key);
    } catch {
      refresh();
    }
  }, [refresh]);

  const unreadCount = items.filter((n) => n.unread).length;

  return (
    <NotificationContext.Provider
      value={{ items, unreadCount, updatedAt, loading, error, refresh, markRead, markAllRead, dismiss }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications harus dipakai di dalam NotificationProvider");
  return ctx;
}
