import { ArrowLeft, Bookmark, MessageSquare, Send, Share2, ThumbsUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Tag from "../components/ui/Tag";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useFetch } from "../hooks/useFetch";
import { addComment, deleteComment, deleteDiscussion, getDiscussion, toggleLike, toggleSave } from "../services/discussionService";
import { assetUrl } from "../services/api";
import { timeAgo } from "../utils/time";
import { shareLink } from "../utils/share";

export default function DiscussionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { data: d, setData, loading, error, reload } = useFetch(() => getDiscussion(Number(id)), [id]);

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [askDelete, setAskDelete] = useState(false);

  const fail = (err: unknown) => toast(err instanceof Error ? err.message : "Terjadi kesalahan", "error");
  const canDelete = (authorId: number) => !!user && (user.id === authorId || user.role === "pengurus");

  const handleLike = async () => {
    if (!d) return;
    const prev = d;
    setData({ ...d, liked: !d.liked, likes: d.likes + (d.liked ? -1 : 1) });
    try {
      const r = await toggleLike(d.id);
      setData((cur) => cur && { ...cur, liked: r.liked, likes: r.likes });
    } catch (err) { setData(prev); fail(err); }
  };

  const handleSave = async () => {
    if (!d) return;
    const prev = d;
    setData({ ...d, saved: !d.saved });
    try {
      const r = await toggleSave(d.id);
      setData((cur) => cur && { ...cur, saved: r.saved });
      toast(r.saved ? "Diskusi disimpan" : "Dihapus dari simpanan", r.saved ? "success" : "info");
    } catch (err) { setData(prev); fail(err); }
  };

  const handleSend = async () => {
    const t = text.trim();
    if (!t || !d || sending) return;
    setSending(true);
    try {
      const c = await addComment(d.id, t);
      setData((cur) => cur && { ...cur, comments: cur.comments + 1, commentList: [...cur.commentList, c] });
      setText("");
      toast("Komentar terkirim");
    } catch (err) { fail(err); }
    finally { setSending(false); }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!d) return;
    try {
      await deleteComment(d.id, commentId);
      setData((cur) => cur && { ...cur, comments: cur.comments - 1, commentList: cur.commentList.filter((c) => c.id !== commentId) });
      toast("Komentar dihapus", "info");
    } catch (err) { fail(err); }
  };

  const handleDeleteDiscussion = async () => {
    if (!d) return;
    setAskDelete(false);
    try {
      await deleteDiscussion(d.id);
      toast("Diskusi dihapus", "info");
      navigate("/komunitas", { replace: true });
    } catch (err) { fail(err); }
  };

  return (
    <div className="page narrow detail">
      <div className="detail-bar">
        <button className="icon-btn plain" onClick={() => navigate(-1)} aria-label="Kembali"><ArrowLeft /></button>
        <b>Detail Diskusi</b>
        <span>
          <button className="icon-btn plain" onClick={() => shareLink(d?.title ?? "Diskusi AgroSmart", toast)} aria-label="Bagikan"><Share2 size={20} /></button>
          {d && canDelete(d.author.id) && (
            <button className="icon-btn plain" onClick={() => setAskDelete(true)} aria-label="Hapus diskusi"><Trash2 size={20} /></button>
          )}
        </span>
      </div>

      {error ? (
        <div className="card result">{error} <button className="see-all" onClick={reload}>Coba lagi</button></div>
      ) : loading || !d ? (
        <div className="card result">Memuat diskusi…</div>
      ) : (
        <>
          <div className="disc-top">
            {d.author.avatarUrl ? (
              <img src={d.author.avatarUrl} alt={d.author.name} className="avatar avatar-img" referrerPolicy="no-referrer" />
            ) : (
              <span className="avatar" />
            )}
            <div><b>{d.author.name}</b><small>{timeAgo(d.createdAt)}</small></div>
            <Tag>{d.tag}</Tag>
          </div>
          <h1 className="detail-title">{d.title}</h1>
          {d.photoUrl && <img src={assetUrl(d.photoUrl)} alt={d.title} className="disc-detail-photo" />}
          {d.body && <p className="detail-text">{d.body}</p>}

          <div className="disc-actions">
            <button className={`act ${d.liked ? "on" : ""}`} onClick={handleLike}>
              <ThumbsUp size={16} fill={d.liked ? "currentColor" : "none"} /> {d.likes}
            </button>
            <span className="act"><MessageSquare size={16} /> {d.comments}</span>
            <button className={`act push ${d.saved ? "on" : ""}`} onClick={handleSave} aria-label="Simpan diskusi">
              <Bookmark size={16} fill={d.saved ? "currentColor" : "none"} />
            </button>
          </div>

          <div className="comments">
            {d.commentList.length === 0 && <p className="meta">Belum ada komentar. Jadilah yang pertama menjawab.</p>}
            {d.commentList.map((c) => (
              <div key={c.id} className="comment">
                {c.author.avatarUrl ? (
                  <img src={c.author.avatarUrl} alt={c.author.name} className="avatar avatar-img" referrerPolicy="no-referrer" />
                ) : (
                  <span className="avatar" />
                )}
                <div className="bubble">
                  <b>{c.author.name}</b> <small>{timeAgo(c.createdAt)}</small>
                  <p>{c.body}</p>
                  {canDelete(c.author.id) && (
                    <button className="see-all" onClick={() => handleDeleteComment(c.id)}>Hapus</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="comment-bar">
            <input placeholder="Tulis komentar..." maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()} />
            <button className="send" onClick={handleSend} disabled={!text.trim() || sending} aria-label="Kirim komentar"><Send size={18} /></button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={askDelete} title="Hapus diskusi ini?" text="Diskusi beserta semua komentarnya akan dihapus dan tidak bisa dikembalikan."
        confirmLabel="Hapus" onConfirm={handleDeleteDiscussion} onCancel={() => setAskDelete(false)}
      />
    </div>
  );
}