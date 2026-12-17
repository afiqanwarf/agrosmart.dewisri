import { Bell, BookOpen, Bookmark, ChevronRight, Clock, HelpCircle, Info, LogOut, Pencil, Sprout, Users } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useFetch } from "../hooks/useFetch";
import { usePlants } from "../hooks/usePlants";
import { useProfile } from "../hooks/useProfile";
import { getStats } from "../services/statsService";

const menu1 = [
  { label: "Notifikasi", icon: Bell, to: "/notifikasi" },
  { label: "Favorit", icon: Bookmark, to: "/favorit" },
  { label: "Riwayat Diagnosis", icon: Clock, to: "/diagnosis" },
];
const menu2 = [
  { label: "Bantuan & FAQ", icon: HelpCircle, to: "/bantuan" },
  { label: "Tentang AgroSmart", icon: Info, to: "/tentang" },
];

function MenuList({ items }: { items: typeof menu1 }) {
  return (
    <div className="card menu-list">
      {items.map(({ label, icon: Icon, to }) => (
        <Link key={label} to={to} className="menu-item">
          <Icon size={20} /> {label} <ChevronRight size={18} className="push" />
        </Link>
      ))}
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, logout } = useAuth();
  const { profile } = useProfile();
  const plants = usePlants();
  const stats = useFetch(getStats, []);
  const [askLogout, setAskLogout] = useState(false);

  const handleLogout = () => {
    setAskLogout(false);
    logout();
    toast("Kamu sudah keluar", "info");
    navigate("/masuk");
  };

  const displayName = user?.name || profile.name;
  const displayRole = user?.bio || profile.role;

  return (
    <div className="page narrow profile">
      <h1 className="page-title">Akun</h1>

      <div className="card profile-card">
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt={displayName} className="avatar big avatar-img" referrerPolicy="no-referrer" />
        ) : (
          <span className="avatar big" />
        )}
        <div className="profile-info">
          <h2>{displayName}</h2>
          <span className="tag tag-outline">{displayRole}</span>
          {(user?.email || user?.phone) && <small>{user.email || user.phone}</small>}
        </div>
        <Link to="/akun/edit" className="profile-edit-btn">
          <Pencil size={14} /> Ubah
        </Link>
      </div>

      <div className="card stats">
        <Link to="/edukasi"><BookOpen color="#1d6b35" /><b>{stats.data?.articlesRead ?? "–"}</b><small>Artikel Dibaca</small></Link>
        <Link to="/komunitas"><Users color="#1d6b35" /><b>{stats.data?.discussions ?? "–"}</b><small>Diskusi Aktif</small></Link>
        <Link to="/tanaman"><Sprout color="#1d6b35" /><b>{plants.ids.length}</b><small>Tanaman Saya</small></Link>
      </div>

      <MenuList items={menu1} />
      <MenuList items={menu2} />

      <div className="card menu-list">
        <button className="menu-item danger" onClick={() => setAskLogout(true)}><LogOut size={20} /> Keluar</button>
      </div>

      <ConfirmDialog
        open={askLogout}
        title="Keluar dari AgroSmart?"
        text="Kamu perlu masuk lagi untuk memakai aplikasi."
        confirmLabel="Keluar"
        onConfirm={handleLogout}
        onCancel={() => setAskLogout(false)}
      />
    </div>
  );
}
