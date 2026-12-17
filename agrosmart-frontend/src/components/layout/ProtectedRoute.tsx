import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Halaman di dalamnya hanya bisa dibuka setelah login
export default function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/masuk" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}