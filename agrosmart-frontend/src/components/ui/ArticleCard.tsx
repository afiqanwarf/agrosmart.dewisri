import { Bookmark, Clock, Eye } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { toggleFavorite } from "../../services/articleService";
import type { Article } from "../../types";
import { formatCount } from "../../utils/format";
import { getYoutubeThumbUrl } from "../../utils/youtube";
import Tag from "./Tag";
import Thumb from "./Thumb";
import { useToast } from "./Toast";

export default function ArticleCard({ a, variant = "grid" }: { a: Article; variant?: "grid" | "row" }) {
  const toast = useToast();
  const [fav, setFav] = useState(a.favorited);
  useEffect(() => setFav(a.favorited), [a.favorited]);

  const handleFav = async (e: MouseEvent) => {
    e.preventDefault();
    const prev = fav;
    setFav(!prev);
    try {
      const r = await toggleFavorite(a.id);
      setFav(r.favorited);
      toast(r.favorited ? "Disimpan ke favorit" : "Dihapus dari favorit", r.favorited ? "success" : "info");
    } catch (err) {
      setFav(prev);
      toast(err instanceof Error ? err.message : "Terjadi kesalahan", "error");
    }
  };

  const videoThumb = getYoutubeThumbUrl(a.videoUrl);
  const isVideo = a.tag === "Video" || Boolean(a.videoUrl);

  if (variant === "row") {
    return (
      <Link to={`/artikel/${a.id}`} className="row-card">
        <Thumb kind={a.kind} src={videoThumb} isVideo={isVideo} className="row-thumb" />
        <div style={{ minWidth: 0 }}>
          <Tag>{a.tag}</Tag>
          <h3>{a.title}</h3>
          <p className="meta">
            <Clock size={12} /> {a.readMinutes} menit {isVideo ? "tonton" : "baca"} <Eye size={12} /> {formatCount(a.views)} dilihat
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/artikel/${a.id}`} className="card article-card">
      <div className="article-img">
        <Thumb kind={a.kind} src={videoThumb} isVideo={isVideo} />
        <button className={`bookmark ${fav ? "on" : ""}`} aria-label="Simpan ke favorit" onClick={handleFav}>
          <Bookmark size={16} fill={fav ? "currentColor" : "none"} />
        </button>
        <span className="tag-float"><Tag onImage>{a.tag}</Tag></span>
      </div>
      <div className="article-body">
        <h3>{a.title}</h3>
        <p className="meta">
          <Clock size={13} /> {a.readMinutes} menit {isVideo ? "tonton" : "baca"} <Eye size={13} /> {formatCount(a.views)} dilihat
        </p>
      </div>
    </Link>
  );
}
