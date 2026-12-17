import { LogOut } from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/images/Logo Agrosmart.svg";
import ConfirmDialog from "../ui/ConfirmDialog";
import { useToast } from "../ui/Toast";
import { sidebarItems } from "./navItems";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const toast = useToast();
  const { logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [askLogout, setAskLogout] = useState(false);

  const handleLogout = () => {
    setAskLogout(false);
    logout();
    toast("Kamu sudah keluar", "info");
    navigate("/masuk");
  };

  return (
    <aside className="sidebar">
      <div className="brand"><img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="brand-logo" /></div>
      <nav>
        {sidebarItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}>
            <Icon size={20} /> {label}
            {to === "/notifikasi" && unreadCount > 0 && <span className="badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="side-promo">Bersama AgroSmart, KWT Dewi Sri Patikraja Semakin Maju</div>
      <button className="side-link logout" onClick={() => setAskLogout(true)}><LogOut size={18} /> Keluar</button>

      <ConfirmDialog
        open={askLogout} title="Keluar dari AgroSmart?" text="Kamu perlu masuk lagi untuk memakai aplikasi."
        confirmLabel="Keluar" onConfirm={handleLogout} onCancel={() => setAskLogout(false)}
      />
    </aside>
  );
}