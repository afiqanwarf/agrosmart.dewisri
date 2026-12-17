import { BookOpen, Home, ScanLine, User, Users } from "lucide-react";
import { NavLink } from "react-router-dom";

const left = [{ to: "/", label: "Beranda", icon: Home }, { to: "/komunitas", label: "Komunitas", icon: Users }];
const right = [{ to: "/edukasi", label: "Edukasi", icon: BookOpen }, { to: "/akun", label: "Akun", icon: User }];

const item = ({ to, label, icon: Icon }: (typeof left)[number]) => (
  <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `bn-link ${isActive ? "active" : ""}`}>
    <Icon size={22} /><span>{label}</span>
  </NavLink>
);

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {left.map(item)}
      <NavLink to="/diagnosis" className="bn-scan" aria-label="Diagnosis"><ScanLine size={26} /></NavLink>
      {right.map(item)}
    </nav>
  );
}
