import { Bookmark, MessageSquare, ThumbsUp } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { toggleLike, toggleSave } from "../../services/discussionService";
import { assetUrl } from "../../services/api";
import type { Discussion } from "../../types";
import { timeAgo } from "../../utils/time";
import Tag from "./Tag";
import { useToast } from "./Toast";

export default function DiscussionCard({ d }: { d: Discussion }) {
  const toast = useToast();
  const [item, setItem] = useState(d);
  useEffect(() => setItem(d), [d]);

  const fail = (err: unknown) => toast(err instanceof Error ? err.message : "Terjadi kesalahan", "error");

  // Tampilan diubah dulu (terasa cepat), lalu disesuaikan dengan jawaban server
  const handleLike = async (e: MouseEvent) => {
    e.preventDefault();
    const prev = item;
    setItem({ ...item, liked: !item.liked, likes: item.likes + (item.liked ? -1 : 1) });
    try {
      const r = await toggleLike(item.id);
      setItem((cur) => ({ ...cur, liked: r.liked, likes: r.likes }));
    } catch (err) { setItem(prev); fail(err); }
  };

  const handleSave = async (e: MouseEvent) => {
    e.preventDefault();
    const prev = item;
    setItem({ ...item, saved: !item.saved });
    try {
      const r = await toggleSave(item.id);
      setItem((cur) => ({ ...cur, saved: r.saved }));
      toast(r.saved ? "Diskusi disimpan" : "Dihapus dari simpanan", r.saved ? "success" : "info");
    } catch (err) { setItem(prev); fail(err); }
  };

  return (
    <Link to={`/diskusi/${item.id}`} className="card disc-card">
      <div className="disc-top">
        {item.author.avatarUrl ? (
          <img src={item.author.avatarUrl} alt={item.author.name} className="avatar avatar-img" referrerPolicy="no-referrer" />
        ) : (
          <span className="avatar" />
        )}
        <div><b>{item.author.name}</b><small>{timeAgo(item.createdAt)}</small></div>
        <Tag>{item.tag}</Tag>
      </div>
      <div className="disc-main">
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3>{item.title}</h3>
          {item.body && <p className="disc-body">{item.body}</p>}
        </div>
        {item.photoUrl && <img src={assetUrl(item.photoUrl)} alt={item.title} className="disc-thumb" loading="lazy" />}
      </div>
      <div className="disc-actions">
        <button className={`act ${item.liked ? "on" : ""}`} onClick={handleLike} aria-label="Suka">
          <ThumbsUp size={15} fill={item.liked ? "currentColor" : "none"} /> {item.likes}
        </button>
        <span className="act"><MessageSquare size={15} /> {item.comments}</span>
        <button className={`act push ${item.saved ? "on" : ""}`} onClick={handleSave} aria-label="Simpan diskusi">
          <Bookmark size={15} fill={item.saved ? "currentColor" : "none"} />
        </button>
      </div>
    </Link>
  );
}