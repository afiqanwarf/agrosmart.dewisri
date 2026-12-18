import { ArrowLeft, Bookmark, Clock, ExternalLink, Eye, Share2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import Tag from "../components/ui/Tag";
import Thumb from "../components/ui/Thumb";
import { useToast } from "../components/ui/Toast";
import { useFetch } from "../hooks/useFetch";
import { getArticle, toggleFavorite } from "../services/articleService";
import { formatCount } from "../utils/format";
import { shareLink } from "../utils/share";
import { getYoutubeEmbedUrl, getYoutubeThumbUrl } from "../utils/youtube";

// Isi artikel: "## Judul" = subjudul, baris "- ..." = daftar, selebihnya paragraf
function Content({ text }: { text: string }) {
  const nodes: JSX.Element[] = [];
  let key = 0;

  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    let idx = 0;
    if (lines[0].startsWith("## ")) {
      nodes.push(<h2 key={key++}>{lines[0].slice(3)}</h2>);
      idx = 1;
    }

    const rest = lines.slice(idx);
    if (rest.length === 0) continue;

    // Kelompokkan baris daftar ("- ...") dan paragraf biasa secara berurutan
    let listBuf: string[] = [];
    let paraBuf: string[] = [];
    const flushList = () => {
      if (!listBuf.length) return;
      nodes.push(<ul key={key++}>{listBuf.map((item, j) => <li key={j}>{item}</li>)}</ul>);
      listBuf = [];
    };
    const flushPara = () => {
      if (!paraBuf.length) return;
      nodes.push(<p key={key++}>{paraBuf.join(" ")}</p>);
      paraBuf = [];
    };

    for (const line of rest) {
      if (line.startsWith("- ")) {
        flushPara();
        listBuf.push(line.slice(2));
      } else {
        flushList();
        paraBuf.push(line);
      }
    }
    flushList();
    flushPara();
  }

  return <div className="article-body-content">{nodes}</div>;
}

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: a, setData, loading, error, reload } = useFetch(() => getArticle(Number(id)), [id]);

  const handleFav = async () => {
    if (!a) return;
    const prev = a;
    setData({ ...a, favorited: !a.favorited });
    try {
      const r = await toggleFavorite(a.id);
      setData((cur) => cur && { ...cur, favorited: r.favorited });
      toast(r.favorited ? "Disimpan ke favorit" : "Dihapus dari favorit", r.favorited ? "success" : "info");
    } catch (err) {
      setData(prev);
      toast(err instanceof Error ? err.message : "Terjadi kesalahan", "error");
    }
  };

  const embedUrl = getYoutubeEmbedUrl(a?.videoUrl);
  const videoThumb = getYoutubeThumbUrl(a?.videoUrl);

  return (
    <div className="page narrow article-detail">
      <div className="cover">
        {a ? <Thumb kind={a.kind} src={videoThumb} className="cover-img" /> : <div className="cover-img" />}
        <div className="cover-bar">
          <button className="icon-btn light" onClick={() => navigate(-1)} aria-label="Kembali"><ArrowLeft size={18} /></button>
          <span>
            <button className="icon-btn light" onClick={handleFav} disabled={!a} aria-label="Simpan ke favorit">
              <Bookmark size={18} fill={a?.favorited ? "currentColor" : "none"} />
            </button>{" "}
            <button className="icon-btn light" onClick={() => shareLink(a?.title ?? "Artikel AgroSmart", toast)} aria-label="Bagikan"><Share2 size={18} /></button>
          </span>
        </div>
      </div>

      {error ? (
        <div className="card result">{error} <button className="see-all" onClick={reload}>Coba lagi</button></div>
      ) : loading || !a ? (
        <div className="card result">Memuat artikel…</div>
      ) : (
        <>
          <Tag>{a.tag}</Tag>
          <h1 className="detail-title">{a.title}</h1>
          <p className="meta">
            <Clock size={13} /> {a.readMinutes} menit {embedUrl ? "tonton" : "baca"}
            <Eye size={13} /> {formatCount(a.views)} dilihat
          </p>

          {embedUrl && (
            <div className="video-section">
              <div className="video-frame">
                <iframe
                  src={embedUrl}
                  title={a.title}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
              {a.videoUrl && (
                <a href={a.videoUrl} target="_blank" rel="noopener noreferrer" className="see-all video-ext">
                  Tonton di YouTube <ExternalLink size={13} />
                </a>
              )}
            </div>
          )}

          <hr />
          <Content text={a.content} />
        </>
      )}
    </div>
  );
}