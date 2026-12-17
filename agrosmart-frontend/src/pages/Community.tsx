import { MessageCircleQuestion, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import DiscussionCard from "../components/ui/DiscussionCard";
import SectionHeader from "../components/ui/SectionHeader";
import { useDebounce, useFetch } from "../hooks/useFetch";
import { listDiscussions } from "../services/discussionService";

const filters = ["Semua", "Diskusi", "Tanya Jawab", "Tips"];

export default function Community() {
  const [active, setActive] = useState("Semua");
  const [q, setQ] = useState("");
  const query = useDebounce(q, 300);
  const { data, loading, error, reload } = useFetch(
    () => listDiscussions({ tag: active === "Semua" ? undefined : active, q: query }),
    [active, query]
  );

  return (
    <div className="page narrow">
      <h1 className="page-title">Komunitas</h1>
      <div className="search-row">
        <div className="search">
          <Search size={18} />
          <input placeholder="Cari topik atau diskusi..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="chips">
        {filters.map((f) => (
          <button key={f} className={`chip ${active === f ? "on" : ""}`} onClick={() => setActive(f)}>{f}</button>
        ))}
      </div>

      <SectionHeader title="Diskusi Terbaru" />
      {error ? (
        <div className="card result">{error} <button className="see-all" onClick={reload}>Coba lagi</button></div>
      ) : loading && !data ? (
        <div className="card result">Memuat diskusi…</div>
      ) : data && data.length === 0 ? (
        <div className="card result">
          {q || active !== "Semua" ? "Tidak ada diskusi yang cocok." : "Belum ada diskusi. Jadilah yang pertama bertanya!"}
        </div>
      ) : (
        <div className="stack">{data?.map((d) => <DiscussionCard key={d.id} d={d} />)}</div>
      )}

      <Link to="/diskusi/baru" className="fab" aria-label="Tanya">
        <MessageCircleQuestion size={20} /> Tanya
      </Link>
    </div>
  );
}