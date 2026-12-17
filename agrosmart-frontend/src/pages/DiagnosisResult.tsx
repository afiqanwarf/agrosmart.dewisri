import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Info,
  MessageCircle,
  Save,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "../components/ui/Toast";
import { useCarePlans } from "../hooks/useCarePlans";
import { useFetch } from "../hooks/useFetch";
import { getArticle } from "../services/articleService";
import { getDiagnosis, saveToHistory } from "../services/diagnosisService";
import type { DiagnosisResult } from "../types";
import { shareLink } from "../utils/share";
import { formatDate } from "../utils/time";

export default function DiagnosisResultPage() {
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const carePlans = useCarePlans();

  const routeState = state as { result?: DiagnosisResult; warning?: string } | null;
  const queryId = Number(searchParams.get("id"));
  const [loaded, setLoaded] = useState<DiagnosisResult | null>(routeState?.result ?? null);
  const [loading, setLoading] = useState(!routeState?.result && Number.isInteger(queryId) && queryId > 0);
  const [saved, setSaved] = useState(Boolean(routeState?.result?.saved));
  const [saving, setSaving] = useState(false);
  const [startingCare, setStartingCare] = useState(false);

  useEffect(() => {
    if (routeState?.result) {
      setLoaded(routeState.result);
      setSaved(Boolean(routeState.result.saved));
      setLoading(false);
      return;
    }
    if (!Number.isInteger(queryId) || queryId < 1) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    getDiagnosis(queryId)
      .then((d) => {
        if (!alive) return;
        setLoaded(d);
        setSaved(Boolean(d.saved));
      })
      .catch(() => {
        if (alive) setLoaded(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [queryId, routeState?.result]);

  const articleQuery = useFetch(
    () => (loaded?.articleId ? getArticle(loaded.articleId) : Promise.resolve(null)),
    [loaded?.articleId]
  );

  const handleBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/diagnosis"));

  if (loading) {
    return (
      <div className="page narrow detail">
        <div className="detail-bar">
          <button className="icon-btn plain" onClick={handleBack} aria-label="Kembali"><ArrowLeft /></button>
          <b>Hasil Diagnosis</b>
          <span />
        </div>
        <div className="card result">Memuat hasil diagnosis…</div>
      </div>
    );
  }

  if (!loaded) return <Navigate to="/diagnosis" replace />;

  const result = loaded;
  const article = articleQuery.data;
  const canCare = !result.healthy && !!result.plan?.length;
  const inCare = carePlans.hasPlan(result.id);
  const lowConfidence = result.confidence < 70;
  const dateText = result.createdAt ? formatDate(result.createdAt) : result.date;

  const handleSave = async () => {
    if (saved || saving) return;
    setSaving(true);
    try {
      const updated = await saveToHistory(result.id);
      setLoaded(updated);
      setSaved(true);
      toast("Disimpan ke riwayat");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan riwayat", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleStartCare = async () => {
    if (inCare) { navigate("/perawatan"); return; }
    if (startingCare) return;
    setStartingCare(true);
    try {
      const ok = await carePlans.addFromDiagnosis(result);
      if (ok) {
        setSaved(true);
        toast("Perawatan berkala dimulai");
        navigate("/perawatan");
      } else {
        toast("Gagal memulai perawatan", "error");
      }
    } finally {
      setStartingCare(false);
    }
  };

  return (
    <div className="page narrow detail diag-page">
      <div className="detail-bar">
        <button className="icon-btn plain" onClick={handleBack} aria-label="Kembali"><ArrowLeft /></button>
        <b>Hasil Diagnosis</b>
        <span>
          <button
            className={`icon-btn plain ${saved ? "act on" : ""}`}
            onClick={handleSave}
            disabled={saved || saving}
            aria-label={saved ? "Tersimpan di riwayat" : "Simpan ke riwayat"}
            title={saved ? "Tersimpan di riwayat" : "Simpan ke riwayat"}
          >
            <Save size={20} />
          </button>
          <button
            className="icon-btn plain"
            onClick={() => shareLink(`${result.plant}: ${result.disease} (AgroSmart)`, toast)}
            aria-label="Bagikan"
            title="Bagikan"
          >
            <Share2 size={20} />
          </button>
        </span>
      </div>

      {/* Ringkasan utama hasil diagnosis */}
      <section className={`card diag-hero ${result.healthy ? "ok" : "warn"}`}>
        {result.photo && (
          <div className="diag-hero-media">
            <img src={result.photo} alt={`Foto ${result.plant}`} />
            <span className={`diag-status-badge ${result.healthy ? "ok" : "warn"}`}>
              {result.healthy ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
              {result.healthy ? "Sehat" : "Terdeteksi Gejala"}
            </span>
          </div>
        )}

        <div className="diag-hero-body">
          <div className="diag-meta-row">
            <span className="tag"><Sparkles size={11} /> {result.plant}</span>
            {dateText && <small>{dateText}</small>}
          </div>

          <h1 className="diag-disease">{result.disease}</h1>

          <div className="diag-conf-box">
            <div className="conf-row">
              <small>Tingkat keyakinan AI</small>
              <b>{result.confidence}%</b>
            </div>
            <div className="bar">
              <i
                className={lowConfidence ? "mid" : result.healthy ? "ok" : "warn"}
                style={{ width: `${result.confidence}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {(routeState?.warning || lowConfidence) && (
        <div className="card diag-alert">
          <AlertTriangle size={18} />
          <div>
            <b>{routeState?.warning ? "Catatan Kualitas Foto" : "Keyakinan AI Rendah"}</b>
            <p>
              {routeState?.warning ||
                "Gejala belum terlihat sangat jelas. Coba foto ulang dari jarak lebih dekat dengan cahaya cukup, atau diskusikan dengan anggota KWT."}
            </p>
          </div>
        </div>
      )}

      {/* Gejala & Penyebab dalam grid responsif */}
      {(result.symptoms || result.cause) && (
        <div className="diag-grid">
          {result.symptoms && (
            <section className="card diag-card">
              <div className="diag-card-head">
                <span className="diag-icon"><Stethoscope size={18} /></span>
                <h3>Gejala Terlihat</h3>
              </div>
              <p>{result.symptoms}</p>
            </section>
          )}
          {result.cause && (
            <section className="card diag-card">
              <div className="diag-card-head">
                <span className="diag-icon info"><Info size={18} /></span>
                <h3>Penyebab</h3>
              </div>
              <p>{result.cause}</p>
            </section>
          )}
        </div>
      )}

      {/* Penanganan */}
      {result.treatment?.length > 0 && (
        <section className="card diag-card">
          <div className="diag-card-head">
            <span className="diag-icon"><ClipboardList size={18} /></span>
            <h3>Langkah Penanganan</h3>
          </div>
          <ol className="diag-steps">
            {result.treatment.map((item, i) => (
              <li key={item}>
                <span className="step-num">{i + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Pencegahan */}
      {result.prevention?.length > 0 && (
        <section className="card diag-card">
          <div className="diag-card-head">
            <span className="diag-icon"><ShieldCheck size={18} /></span>
            <h3>Pencegahan</h3>
          </div>
          <ul className="diag-checks">
            {result.prevention.map((item) => (
              <li key={item}>
                <Check size={15} className="diag-check-ico" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Pratinjau Jadwal Perawatan Berkala */}
      {canCare && (
        <section className="card diag-card diag-care-preview">
          <div className="diag-card-head" style={{ marginBottom: 6 }}>
            <span className="diag-icon warm">
              <CalendarClock size={18} />
            </span>
            <div style={{ minWidth: 0 }}>
              <h3>Rencana Perawatan Berkala</h3>
              <small>Durasi {result.durationDays || 14} hari · {result.plan!.length} langkah rutin</small>
            </div>
          </div>

          <div className="diag-plan-list">
            {result.plan!.map((step) => (
              <div key={step.id} className="diag-plan-item">
                <span className="diag-plan-label">{step.label}</span>
                <span className="slot">Tiap {step.everyDays} hari</span>
              </div>
            ))}
          </div>

          <button className="btn-green full" onClick={handleStartCare} disabled={startingCare}>
            <ClipboardList size={18} />
            {inCare ? "Lihat Jadwal Perawatan" : startingCare ? "Menyiapkan jadwal…" : "Mulai Perawatan Berkala"}
          </button>
        </section>
      )}

      {article && (
        <Link to={`/artikel/${article.id}`} className="card edu-link">
          <BookOpen size={20} color="#1d6b35" />
          <div className="edu-link-text"><small>Baca panduan terkait di Edukasi</small><b>{article.title}</b></div>
          <ChevronRight size={18} className="push" />
        </Link>
      )}

      {/* Aksi cepat */}
      <div className="diag-actions">
        {!canCare && (
          <button className="btn-green full" onClick={handleSave} disabled={saved || saving}>
            <Save size={18} /> {saved ? "Tersimpan di Riwayat" : saving ? "Menyimpan…" : "Simpan ke Riwayat"}
          </button>
        )}
        <div className={`diag-actions-row ${canCare ? "three" : ""}`}>
          {canCare && (
            <button className="btn-outline" onClick={handleSave} disabled={saved || saving}>
              <Save size={17} /> {saved ? "Tersimpan" : saving ? "Menyimpan…" : "Simpan"}
            </button>
          )}
          <button className="btn-outline" onClick={() => navigate("/diskusi/baru")}>
            <MessageCircle size={17} /> Tanya KWT
          </button>
          <button className="btn-outline" onClick={() => navigate("/diagnosis")}>
            <Camera size={17} /> Diagnosis Foto Lain
          </button>
        </div>
      </div>

      <p className="meta diag-disclaimer">Perkiraan awal dari AI — bukan pengganti pemeriksaan langsung penyuluh pertanian.</p>
    </div>
  );
}
