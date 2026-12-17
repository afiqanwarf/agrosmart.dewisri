import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "./BottomNav";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

// Halaman detail di HP tidak menampilkan navbar bawah (sesuai desain)
const hideBottomOn = ["/diskusi", "/artikel", "/cuaca", "/diagnosis/hasil"];

export default function Layout() {
  const { pathname } = useLocation();
  const hideBottom = hideBottomOn.some((p) => pathname.startsWith(p));
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <main className={`content ${hideBottom ? "no-bottom" : ""}`}><Outlet /></main>
      </div>
      {!hideBottom && <BottomNav />}
    </div>
  );
}
