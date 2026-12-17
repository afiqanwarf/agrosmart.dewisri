import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function SectionHeader({ title, to }: { title: string; to?: string }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {to && <Link to={to} className="see-all">Lihat Semua <ChevronRight size={14} /></Link>}
    </div>
  );
}