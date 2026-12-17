import { BookOpen, Bell, Bookmark, Camera, CloudSun, Home, Sprout, User, Users } from "lucide-react";

export const sidebarItems = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/komunitas", label: "Komunitas", icon: Users },
  { to: "/edukasi", label: "Edukasi", icon: BookOpen },
  { to: "/diagnosis", label: "Diagnosis", icon: Camera },
  { to: "/cuaca", label: "Cuaca", icon: CloudSun },
  { to: "/perawatan", label: "Perawatan Tanaman", icon: Sprout },
  { to: "/favorit", label: "Favorit", icon: Bookmark },
  { to: "/notifikasi", label: "Notifikasi", icon: Bell },
  { to: "/akun", label: "Akun", icon: User },
];
