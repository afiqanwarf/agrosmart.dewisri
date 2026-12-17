import { Check, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/ui/PageHeader";
import PlantIcon from "../components/ui/PlantIcon";
import { useToast } from "../components/ui/Toast";
import { usePlants } from "../hooks/usePlants";

export default function MyPlants() {
  const toast = useToast();
  const { catalog, myPlants, has, toggle, ready, error } = usePlants();
  const [open, setOpen] = useState(false);

  const handleToggle = (id: string, name: string, wasOn: boolean) => {
    toggle(id);
    toast(wasOn ? `${name} dihapus` : `${name} ditambahkan`, wasOn ? "info" : "success");
  };

  return (
    <div className="page narrow">
      <PageHeader title="Tanaman Saya" />

      {!ready ? (
        <div className="card result">{error || "Memuat tanaman…"}</div>
      ) : myPlants.length === 0 ? (
        <div className="card result">Belum ada tanaman. Tekan tombol di bawah untuk memilih.</div>
      ) : (
        <div className="stack">
          {myPlants.map((p) => (
            <div key={p.id} className="card care-card">
              <div className="care-head">
                <PlantIcon plant={p} size={48} />
                <div><b>{p.name}</b><small>{p.tip}</small></div>
                <button className="hist-del push" aria-label={`Hapus ${p.name}`} onClick={() => handleToggle(p.id, p.name, true)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn-green full" disabled={!ready} onClick={() => setOpen(true)}><Plus size={18} /> Tambah Tanaman</button>

      {open && (
        <div className="overlay sheet-wrap" onClick={() => setOpen(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Pilih tanaman" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <h3>Pilih Tanaman</h3>
              <button className="icon-btn plain" onClick={() => setOpen(false)} aria-label="Tutup"><X /></button>
            </div>
            <div className="plant-grid">
              {catalog.map((p) => {
                const on = has(p.id);
                return (
                  <button key={p.id} className={`plant-tile ${on ? "on" : ""}`} onClick={() => handleToggle(p.id, p.name, on)}>
                    <PlantIcon plant={p} size={56} />
                    <span>{p.name}</span>
                    {on && <i className="tick"><Check size={12} /></i>}
                  </button>
                );
              })}
            </div>
            <button className="btn-green full" onClick={() => setOpen(false)}>Selesai</button>
          </div>
        </div>
      )}
    </div>
  );
}