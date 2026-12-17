import { Bell, ChevronDown, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";

export default function Topbar() {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  return (
    <header className="topbar">
      <div className="search"><Search size={18} /><input placeholder="Cari artikel, diskusi, atau topik..." /></div>
      <Link to="/notifikasi" className="bell" aria-label="Notifikasi">
        <Bell size={22} />
        {unreadCount > 0 && <span className="badge-dot">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </Link>
      <Link to="/akun" className="me" aria-label="Akun">
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="avatar avatar-img" referrerPolicy="no-referrer" />
        ) : (
          <span className="avatar" />
        )}
        <ChevronDown size={16} />
      </Link>
    </header>
  );
}
