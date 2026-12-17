import { Bookmark, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ArticleCard from "../components/ui/ArticleCard";
import SectionHeader from "../components/ui/SectionHeader";
import Tag from "../components/ui/Tag";
import Thumb from "../components/ui/Thumb";
import { useDebounce, useFetch } from "../hooks/useFetch";
import { listArticles } from "../services/articleService";
import { formatCount } from "../utils/format";
import { getYoutubeThumbUrl } from "../utils/youtube";

const filters = ["Semua", "Artikel", "Tips", "Tutorial", "Video"];

export default function Education() {
  const [active, setActive] = useState("Semua");
  const [q, setQ] = useState("");
  const query = useDebounce(q, 300);
  const { data, loading, error, reload } = useFetch(
    () => listArticles({ tag: active === "Semua" ? undefined : active, q: query }),
    [active, query]
  );
  const featured = data?.[0];
  const rest = data?.slice(1) ?? [];

  return (
    <div className="page narrow">
      <h1 className="page-title">Edukasi</h1>
      <div className="search-row">
        <div className="search">
          <Search size={18} />
          <input placeholder="Cari artikel, video, atau tutorial..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Link to="/favorit" className="icon-btn" aria-label="Favorit"><Bookmark size={18} /></Link>
      </div>
      <div className="chips wrap">
        {filters.map((f) => (
          <button key={f} className={`chip ${active === f ? "on" : ""}`} onClick={() => setActive(f)}>{f}</button>
        ))}
      </div>

      {error ? (
        <div className="card result">{error} <button className="see-all" onClick={reload}>Coba lagi</button></div>
      ) : loading && !data ? (
        <div className="card result">Memuat artikel…</div>
      ) : !featured ? (
        <div className="card result">Tidak ada artikel yang cocok.</div>
      ) : (
        <>
          <Link to={`/artikel/${featured.id}`} className="featured">
            <Thumb
              kind={featured.kind}
              src={getYoutubeThumbUrl(featured.videoUrl)}
              isVideo={featured.tag === "Video" || Boolean(featured.videoUrl)}
              className="featured-img"
            />
            <div className="featured-text">
              <Tag onImage>{featured.tag}</Tag>
              <h2>{featured.title}</h2>
              <small>{featured.readMinutes} menit {featured.videoUrl ? "tonton" : "baca"} · {formatCount(featured.views)} dilihat</small>
            </div>
          </Link>
          {rest.length > 0 && (
            <>
              <SectionHeader title="Rekomendasi Untukmu" />
              <div className="stack">{rest.map((a) => <ArticleCard key={a.id} a={a} variant="row" />)}</div>
            </>
          )}
        </>
      )}
    </div>
  );
}