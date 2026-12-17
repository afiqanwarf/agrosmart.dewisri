import { Camera, ImagePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/ui/Toast";
import { createDiscussion } from "../services/discussionService";
import { compressJpeg } from "../utils/image";

const tags = ["Tips", "Diskusi", "Tanya Jawab"];

export default function CreateDiscussion() {
  const navigate = useNavigate();
  const toast = useToast();
  const [text, setText] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFile = (picked?: File) => {
    if (!picked) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const clearPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  };

  const handlePost = async () => {
    if (posting) return;
    setPosting(true);
    try {
      const photo = file ? await compressJpeg(file, 960, 280_000) : null;
      const d = await createDiscussion(text, tag ?? undefined, photo);
      toast("Diskusi terkirim");
      navigate(`/diskusi/${d.id}`, { replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengirim diskusi", "error");
      setPosting(false);
    }
  };

  return (
    <div className="page narrow detail">
      <div className="detail-bar">
        <button className="icon-btn plain" onClick={() => navigate(-1)} aria-label="Tutup"><X /></button>
        <b>Buat Diskusi</b>
        <button className="btn-green sm" disabled={text.trim().length < 3 || posting} onClick={handlePost}>
          {posting ? "Mengirim…" : "Posting"}
        </button>
      </div>

      <textarea
        className="textarea"
        rows={6}
        maxLength={5000}
        placeholder="Apa yang ingin kamu tanyakan atau bagikan? Baris pertama jadi judul."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <p className="label">Lampirkan Foto <small>(Opsional, maks. 1 foto)</small></p>
      {preview ? (
        <div className="photo-wrap">
          <img src={preview} alt="Pratinjau foto diskusi" className="preview-img" />
          <button type="button" className="remove" onClick={clearPhoto} aria-label="Hapus foto">
            <X size={18} />
          </button>
        </div>
      ) : (
        <div className="scan-pick-row">
          <label className="scan-pick-btn">
            <Camera size={17} /> Kamera
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
          <label className="scan-pick-btn">
            <ImagePlus size={17} /> Pilih dari Galeri
            <input type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
        </div>
      )}

      <p className="label">Pilih Tag <small>(Opsional)</small></p>
      <div className="chips">
        {tags.map((t) => (
          <button key={t} className={`chip ${tag === t ? "on" : ""}`} onClick={() => setTag(tag === t ? null : t)}>{t}</button>
        ))}
      </div>
    </div>
  );
}
