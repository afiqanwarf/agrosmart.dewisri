import {
  BookOpen,
  CalendarClock,
  Check,
  ChevronRight,
  Droplets,
  Plus,
  Stethoscope,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import PageHeader from "../components/ui/PageHeader";
import PlantIcon from "../components/ui/PlantIcon";
import { useToast } from "../components/ui/Toast";
import type { PlantInfo } from "../data/plants";
import { useCarePlans } from "../hooks/useCarePlans";
import { daysBetween, usePlants, ymd } from "../hooks/usePlants";

type CareTab = "all" | "disease" | "routine";

const tasksOf = (p: PlantInfo) => [
  { id: "pupuk", label: "Pemupukan", every: p.fertilizeEvery },
  { id: "hama", label: "Cek hama & penyakit", every: p.pestCheckEvery },
  { id: "gulma", label: "Bersihkan gulma", every: 7 },
];

function statusOf(last: string | undefined, every: number, today: string) {
  if (last === today) return { doneToday: true, due: false, badge: "Selesai", text: "Dicatat hari ini" };
  if (!last) return { doneToday: false, due: true, badge: "Hari ini", text: "Belum pernah dicatat" };
  const since = daysBetween(last, today);
  const left = every - since;
  if (left <= 0) {
    return { doneToday: false, due: true, badge: "Jatuh tempo", text: `Terakhir ${since} hari lalu` };
  }
  return { doneToday: false, due: false, badge: `${left} hari lagi`, text: `Terakhir ${since} hari lalu` };
}

export default function PlantCare() {
  const toast = useToast();
  const { myPlants, done, toggleTask, ready, error } = usePlants();
  const care = useCarePlans();
  const [tab, setTab] = useState<CareTab>("all");
  const [removeId, setRemoveId] = useState<number | null>(null);
  const today = ymd();

  const handleTask = (p: PlantInfo, taskId: string, label: string, wasDone: boolean) => {
    toggleTask(p.id, taskId);
    toast(wasDone ? "Dibatalkan" : `${label} ${p.name} dicatat selesai`, wasDone ? "info" : "success");
  };

  const handleStep = (planId: number, stepId: string, label: string, wasDone: boolean) => {
    care.toggleStep(planId, stepId);
    toast(wasDone ? "Dibatalkan" : `${label}: selesai`, wasDone ? "info" : "success");
  };

  const handleRemove = () => {
    if (removeId !== null) {
      care.removePlan(removeId);
      toast("Perawatan dihentikan", "info");
    }
    setRemoveId(null);
  };

  // Hitung ringkasan progres tugas yang jatuh tempo / selesai hari ini
  let dueToday = 0;
  let completedToday = 0;
  for (const plan of care.plans) {
    const elapsed = daysBetween(plan.startDate, today) + 1;
    if (elapsed > plan.durationDays) continue;
    for (const s of plan.steps) {
      const st = statusOf(care.lastDone(plan.id, s.id), s.everyDays, today);
      if (st.doneToday) completedToday++;
      else if (st.due) dueToday++;
    }
  }
  for (const p of myPlants) {
    for (const t of tasksOf(p)) {
      const st = statusOf(done[`${p.id}:${t.id}`], t.every, today);
      if (st.doneToday) completedToday++;
      else if (st.due) dueToday++;
    }
  }
  const totalToday = completedToday + dueToday;
  const pct = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 100;

  return (
    <div className="page narrow care-page">
      <div className="care-topbar">
        <PageHeader title="Perawatan Tanaman" />
        <Link to="/tanaman" className="notif-action-pill">
          <Plus size={15} /> Tanaman
        </Link>
      </div>

      {/* Ringkasan progres hari ini + akses cepat penyiraman */}
      <div className="card care-summary">
        <div className="care-summary-top">
          <div>
            <small>Progres perawatan hari ini</small>
            <b>{totalToday === 0 ? "Belum ada jadwal aktif" : `${completedToday} dari ${totalToday} tugas selesai`}</b>
          </div>
          <Link to="/cuaca" className="care-water-pill">
            <Droplets size={15} /> Jadwal Siram
          </Link>
        </div>
        {totalToday > 0 && (
          <div className="bar">
            <i style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      <div className="chips">
        <button className={`chip ${tab === "all" ? "on" : ""}`} onClick={() => setTab("all")}>
          Semua
        </button>
        <button className={`chip ${tab === "disease" ? "on" : ""}`} onClick={() => setTab("disease")}>
          Penyakit ({care.plans.length})
        </button>
        <button className={`chip ${tab === "routine" ? "on" : ""}`} onClick={() => setTab("routine")}>
          Rutin ({myPlants.length})
        </button>
      </div>

      {/* ===== Perawatan penyakit (dari hasil diagnosis) ===== */}
      {(tab === "all" || tab === "disease") && (
        <section>
          <div className="section-header">
            <h2>Perawatan Penyakit</h2>
            <Link to="/diagnosis" className="see-all">Diagnosis Baru <ChevronRight size={14} /></Link>
          </div>
          {care.plans.length === 0 ? (
            <div className="card care-empty">
              <span className="diag-icon"><CalendarClock size={18} /></span>
              <div>
                <b>Belum ada perawatan penyakit</b>
                <p>Setelah mendiagnosis tanaman yang sakit, tekan <b>Mulai Perawatan Berkala</b> agar jadwalnya muncul di sini.</p>
                <Link to="/diagnosis" className="see-all" style={{ marginTop: 6 }}>Buka Diagnosis <ChevronRight size={14} /></Link>
              </div>
            </div>
          ) : (
            <div className="stack">
              {care.plans.map((plan) => {
                const elapsed = daysBetween(plan.startDate, today) + 1;
                const finished = elapsed > plan.durationDays;
                const day = Math.min(elapsed, plan.durationDays);
                const progressPct = Math.round((day / plan.durationDays) * 100);
                return (
                  <div key={plan.id} className="card care-card">
                    <div className="care-disease-head">
                      <div className="care-disease-photo">
                        {plan.photo ? (
                          <img src={plan.photo} alt={plan.plant} />
                        ) : (
                          <span className="diag-icon warm">
                            <Stethoscope size={22} />
                          </span>
                        )}
                      </div>
                      <div className="care-disease-info">
                        <b className="care-disease-name">{plan.disease}</b>
                        <span className="tag tag-outline">{plan.plant}</span>
                      </div>
                      <div className="care-disease-aside">
                        <button
                          className="icon-inline"
                          aria-label="Hentikan perawatan"
                          title="Hentikan perawatan"
                          onClick={() => setRemoveId(plan.id)}
                        >
                          <Trash2 size={18} />
                        </button>
                        <span className={`care-day-pill ${finished ? "done" : ""}`}>
                          {finished ? "Selesai" : `Hari ${day}/${plan.durationDays}`}
                        </span>
                      </div>
                    </div>

                    <div className="bar" style={{ margin: "10px 0 6px" }}>
                      <i style={{ width: `${progressPct}%` }} />
                    </div>

                    {finished ? (
                      <div className="care-finish-note">
                        <span>Masa perawatan {plan.durationDays} hari selesai. Foto ulang tanaman untuk memastikan sudah pulih.</span>
                        <Link to="/diagnosis" className="see-all">Diagnosis ulang <ChevronRight size={14} /></Link>
                      </div>
                    ) : (
                      <div className="care-tasks">
                        {plan.steps.map((s) => {
                          const st = statusOf(care.lastDone(plan.id, s.id), s.everyDays, today);
                          return (
                            <button
                              key={s.id}
                              className={`task-row ${st.doneToday ? "done" : ""}`}
                              onClick={() => handleStep(plan.id, s.id, s.label, st.doneToday)}
                            >
                              <span className="check">{st.doneToday && <Check size={14} />}</span>
                              <div className="task-row-text">
                                <b>{s.label}</b>
                                <small>{st.text} · tiap {s.everyDays} hari</small>
                              </div>
                              <span className={`task-badge ${st.doneToday ? "done" : st.due ? "due" : ""}`}>
                                {st.badge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {(plan.diagnosisId || plan.articleId) && (
                      <div className="care-card-foot">
                        {plan.diagnosisId && (
                          <Link to={`/diagnosis/hasil?id=${plan.diagnosisId}`} className="care-foot-link">
                            <Stethoscope size={14} /> Hasil Diagnosis
                          </Link>
                        )}
                        {plan.articleId && (
                          <Link to={`/artikel/${plan.articleId}`} className="care-foot-link">
                            <BookOpen size={14} /> Baca Panduan
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===== Perawatan rutin ===== */}
      {(tab === "all" || tab === "routine") && (
        <section>
          <div className="section-header">
            <h2>Jadwal Perawatan Rutin</h2>
            <Link to="/tanaman" className="see-all">Kelola Tanaman <ChevronRight size={14} /></Link>
          </div>
          {!ready ? (
            <div className="card result">{error || "Memuat tanaman…"}</div>
          ) : myPlants.length === 0 ? (
            <div className="card result">Belum ada tanaman. <Link to="/tanaman" className="see-all">Tambah tanaman</Link></div>
          ) : (
            <div className="stack">
              {myPlants.map((p) => (
                <div key={p.id} className="card care-card">
                  <div className="care-head">
                    <PlantIcon plant={p} size={48} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <b>{p.name}</b>
                      <small>{p.tip}</small>
                    </div>
                  </div>
                  <div className="care-tasks">
                    {tasksOf(p).map((t) => {
                      const st = statusOf(done[`${p.id}:${t.id}`], t.every, today);
                      return (
                        <button
                          key={t.id}
                          className={`task-row ${st.doneToday ? "done" : ""}`}
                          onClick={() => handleTask(p, t.id, t.label, st.doneToday)}
                        >
                          <span className="check">{st.doneToday && <Check size={14} />}</span>
                          <div className="task-row-text">
                            <b>{t.label}</b>
                            <small>{st.text}</small>
                          </div>
                          <span className={`task-badge ${st.doneToday ? "done" : st.due ? "due" : ""}`}>
                            {st.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <p className="meta">Jadwal bersifat umum. Sesuaikan dengan kondisi kebun dan saran penyuluh pertanian.</p>

      <ConfirmDialog
        open={removeId !== null}
        title="Hentikan perawatan ini?"
        text="Jadwal dan catatan perawatan penyakit ini akan dihapus."
        confirmLabel="Hentikan"
        onConfirm={handleRemove}
        onCancel={() => setRemoveId(null)}
      />
    </div>
  );
}
