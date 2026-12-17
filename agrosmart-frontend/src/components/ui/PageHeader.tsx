import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PageHeader({ title }: { title: string }) {
  const navigate = useNavigate();
  // Kalau tidak ada halaman sebelumnya, kembali ke Beranda
  const handleBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));
  return (
    <div className="page-header">
      <button className="icon-btn plain" onClick={handleBack} aria-label="Kembali"><ArrowLeft /></button>
      <h1>{title}</h1>
    </div>
  );
}