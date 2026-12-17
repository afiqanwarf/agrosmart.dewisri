import {
  BellOff,
  Check,
  CheckCheck,
  ChevronRight,
  CloudRain,
  MessageCircle,
  ScanLine,
  Sprout,
  X,
} from "lucide-react";
import { useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader";
import { useToast } from "../components/ui/Toast";
import { useNotifications } from "../context/NotificationContext";
import type { AppNotification, NotificationType } from "../types";
import { timeAgo } from "../utils/time";

type Filter = "all" | "unread" | "read";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "unread", label: "Belum Dibaca" },
  { id: "read", label: "Dibaca" },
];

const metaMap: Record<NotificationType, { icon: typeof CloudRain; label: string; cta: string }> = {
  weather: { icon: CloudRain, label: "Cuaca", cta: "Lihat Cuaca" },
  care: { icon: Sprout, label: "Perawatan", cta: "Buka Jadwal" },
  community: { icon: MessageCircle, label: "Komunitas", cta: "Buka Diskusi" },
  diagnosis: { icon: ScanLine, label: "Diagnosis", cta: "Lihat Hasil" },
};

export default function Notifications() {
  const navigate = useNavigate();
  const toast = useToast();
  const { items, unreadCount, loading, error, refresh, markRead, markAllRead, dismiss } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = items.filter((n) => {
    if (filter === "unread") return n.unread;
    if (filter === "read") return !n.unread;
    return true;
  });

  const handleOpen = async (n: AppNotification) => {
    if (n.unread) markRead([n.key]);
    navigate(n.link);
  };

  const handleMarkOne = (e: MouseEvent, n: AppNotification) => {
    e.stopPropagation();
    markRead([n.key]);
    toast("Ditandai sudah dibaca", "info");
  };

  const handleDismiss = (e: MouseEvent, n: AppNotification) => {
    e.stopPropagation();
    dismiss(n.key);
    toast("Notifikasi dihapus", "info");
  };

  const handleMarkAll = async () => {
    await markAllRead();
    toast("Semua notifikasi ditandai sudah dibaca");
  };

  return (
    <div className="page narrow notif-page">
      <div className="notif-header-row">
        <PageHeader title="Notifikasi" />
        {unreadCount > 0 && (
          <button type="button" className="notif-action-pill" onClick={handleMarkAll}>
            <CheckCheck size={15} /> Tandai dibaca
          </button>
        )}
      </div>

      <div className="chips">
        {filters.map((f) => (
          <button key={f.id} className={`chip ${filter === f.id ? "on" : ""}`} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      {error && items.length === 0 ? (
        <div className="card result">
          {error} <button className="see-all" onClick={refresh}>Coba lagi</button>
        </div>
      ) : loading && items.length === 0 ? (
        <div className="card result">Memuat notifikasi realtime…</div>
      ) : visible.length === 0 ? (
        <div className="card notif-empty">
          <span className="notif-empty-ico"><BellOff size={24} /></span>
          <b>{filter === "all" ? "Belum ada notifikasi" : "Tidak ada notifikasi di kategori ini"}</b>
          <small>Notifikasi cuaca, jadwal perawatan, balasan diskusi, dan hasil diagnosis akan muncul otomatis di sini.</small>
        </div>
      ) : (
        <div className="stack">
          {visible.map((n) => {
            const m = metaMap[n.type];
            const Icon = m.icon;
            return (
              <div
                key={n.key}
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(n)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpen(n);
                  }
                }}
                className={`card notif-item ${n.unread ? "unread" : ""}`}
              >
                <span className={`notif-ico ${n.type}`}>
                  <Icon size={20} />
                  {n.unread && <i className="notif-ico-dot" aria-hidden="true" />}
                </span>
                <div className="notif-body">
                  <div className="notif-top">
                    <span className={`notif-cat ${n.type}`}>{m.label}</span>
                    {n.unread && <span className="notif-new-pill">Baru</span>}
                    <small>{timeAgo(n.createdAt)}</small>
                  </div>
                  <b className="notif-title">{n.title}</b>
                  <p className="notif-text">{n.text}</p>
                  <span className="see-all notif-cta">{m.cta} <ChevronRight size={13} /></span>
                </div>
                <div className="notif-tools">
                  {n.unread && (
                    <button
                      type="button"
                      className="icon-inline"
                      onClick={(e) => handleMarkOne(e, n)}
                      aria-label="Tandai sudah dibaca"
                      title="Tandai sudah dibaca"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-inline"
                    onClick={(e) => handleDismiss(e, n)}
                    aria-label="Hapus notifikasi"
                    title="Hapus notifikasi"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
