import {
  AlertTriangle,
  Camera,
  ChevronRight,
  Focus,
  ImagePlus,
  Leaf,
  Loader2,
  ScanLine,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState, type DragEvent } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import PageHeader from "../components/ui/PageHeader";
import SectionHeader from "../components/ui/SectionHeader";
import Thumb from "../components/ui/Thumb";
import { useToast } from "../components/ui/Toast";
import { useFetch } from "../hooks/useFetch";
import { analyzeImage, getHistory, removeFromHistory } from "../services/diagnosisService";
import type { DiagnosisResult } from "../types";
import { formatDate } from "../utils/time";

type HistFilter = "all" | "sick" | "healthy";

export default function Diagnosis() {
  const navigate = useNavigate();
  const toast = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; message: string } | null>(null);
  const [histFilter, setHistFilter] = useState<HistFilter>("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const history = useFetch(getHistory, []);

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
    setFeedback(null);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith("image/")) {
      handleFile(dropped);
    }
  };

  const clearPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setFeedback(null);
  };

  const handleAnalyze = async () => {
    if (!file || analyzing) return;
    setAnalyzing(true);
    setFeedback(null);
    try {
      const res = await analyzeImage(file);
      if (res.outcome !== "ok") {
        setFeedback({ title: "Perlu foto ulang", message: res.message });
        return;
      }
      navigate(`/diagnosis/hasil?id=${res.diagnosis.id}`, {
        state: { result: res.diagnosis, warning: res.warning },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menganalisis foto. Coba lagi.";
      setFeedback({ title: "Analisis belum berhasil", message: msg });
      toast(msg, "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const openHistoryItem = (item: DiagnosisResult) => {
    navigate(`/diagnosis/hasil?id=${item.id}`, { state: { result: item } });
  };

  const confirmDelete = async () => {
    if (deleteId === null) return;
    const id = deleteId;
    setDeleteId(null);
    try {
      await removeFromHistory(id);
      history.setData((cur) => cur?.filter((x) => x.id !== id) ?? []);
      toast("Riwayat dihapus", "info");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menghapus riwayat", "error");
    }
  };

  const filteredHistory = (history.data ?? []).filter((item) => {
    if (histFilter === "healthy") return item.healthy;
    if (histFilter === "sick") return !item.healthy;
    return true;
  });

  return (
    <div className="page narrow scan-page">
      <PageHeader title="Diagnosis Tanaman" />

      {/* Kartu pemindaian foto utama */}
      <section className="card scan-card">
        {preview ? (
          <div className="scan-preview-wrap">
            <img src={preview} alt="Foto tanaman" className="scan-preview-img" />
            <button type="button" className="remove" onClick={clearPhoto} aria-label="Hapus foto">
              <X size={18} />
            </button>
          </div>
        ) : (
          <label
            className={`scan-drop ${dragging ? "drag" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <span className="scan-drop-ico"><Camera size={28} /></span>
            <b>Ambil atau unggah foto tanaman</b>
            <small>Pilih foto daun, buah, atau batang yang ingin diperiksa</small>
            <input type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
        )}

        <div className="scan-pick-row">
          <label className="scan-pick-btn">
            <Camera size={17} /> Kamera
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
          <label className="scan-pick-btn">
            <ImagePlus size={17} /> Galeri
            <input type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
        </div>

        {feedback && (
          <div className="diag-alert" style={{ borderRadius: 12 }} role="alert">
            <AlertTriangle size={18} />
            <div>
              <b>{feedback.title}</b>
              <p>{feedback.message}</p>
            </div>
          </div>
        )}

        <button className="btn-green full" disabled={!file || analyzing} onClick={handleAnalyze}>
          {analyzing ? (
            <><Loader2 size={18} className="spin" /> Menganalisis dengan AI…</>
          ) : (
            <><ScanLine size={18} /> Analisis Sekarang</>
          )}
        </button>
      </section>

      {/* Tips ringkas agar foto jelas */}
      <div className="scan-tips-grid">
        <div className="card scan-tip">
          <span className="diag-icon"><Sun size={16} /></span>
          <small>Cahaya cukup</small>
        </div>
        <div className="card scan-tip">
          <span className="diag-icon"><Focus size={16} /></span>
          <small>Fokus jelas</small>
        </div>
        <div className="card scan-tip">
          <span className="diag-icon"><Leaf size={16} /></span>
          <small>Dekat gejala</small>
        </div>
      </div>

      {/* Riwayat diagnosis tersimpan */}
      <SectionHeader title={`Riwayat Diagnosis${history.data?.length ? ` (${history.data.length})` : ""}`} />

      {history.data && history.data.length > 0 && (
        <div className="chips">
          <button className={`chip ${histFilter === "all" ? "on" : ""}`} onClick={() => setHistFilter("all")}>Semua</button>
          <button className={`chip ${histFilter === "sick" ? "on" : ""}`} onClick={() => setHistFilter("sick")}>Terdeteksi</button>
          <button className={`chip ${histFilter === "healthy" ? "on" : ""}`} onClick={() => setHistFilter("healthy")}>Sehat</button>
        </div>
      )}

      {history.error ? (
        <div className="card result">
          {history.error} <button className="see-all" onClick={history.reload}>Coba lagi</button>
        </div>
      ) : history.loading && !history.data ? (
        <div className="card result">Memuat riwayat…</div>
      ) : filteredHistory.length === 0 ? (
        <div className="card result">
          {history.data?.length ? "Tidak ada riwayat pada filter ini." : "Belum ada riwayat diagnosis tersimpan."}
        </div>
      ) : (
        <div className="stack">
          {filteredHistory.map((item) => (
            <div key={item.id} className="card hist-row">
              <button className="hist-open" onClick={() => openHistoryItem(item)}>
                {item.photo ? (
                  <img src={item.photo} alt={item.plant} className="hist-img" />
                ) : (
                  <Thumb kind="leaf" className="hist-img" />
                )}
                <div className="hist-meta">
                  <div className="hist-top">
                    <span className="tag">{item.plant}</span>
                    <small>{item.createdAt ? formatDate(item.createdAt) : item.date}</small>
                  </div>
                  <b className="hist-disease-title">{item.disease}</b>
                </div>
                <span className={item.healthy ? "pill-ok sm" : "pill-warn"}>
                  {item.healthy ? "Sehat" : `${item.confidence}%`}
                </span>
                <ChevronRight size={16} className="hist-arrow" />
              </button>
              <button className="icon-inline" aria-label="Hapus riwayat" onClick={() => setDeleteId(item.id)}>
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      )}

      {analyzing && (
        <div className="overlay">
          <div className="dialog loading" role="status" aria-live="polite">
            <Loader2 size={36} color="#1d6b35" className="spin" />
            <b>AI sedang memeriksa foto tanaman…</b>
            <p>Mohon tunggu beberapa detik, jangan tutup halaman ini.</p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Hapus riwayat diagnosis?"
        text="Data diagnosis ini akan dihapus dari riwayat."
        confirmLabel="Hapus"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
