import { Camera, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useProfile } from "../hooks/useProfile";

function compressAvatar(file: File, size = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Browser tidak mendukung pemrosesan gambar."));
        return;
      }
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Foto tidak bisa dibaca."));
    };
    img.src = url;
  });
}

export default function EditProfile() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, updateProfile } = useAuth();
  const { profile, update } = useProfile();

  const [name, setName] = useState<string>(user?.name || profile.name);
  const [bio, setBio] = useState<string>(user?.bio || profile.role);
  const [phone, setPhone] = useState<string>(user?.phone || "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePickAvatar = async (file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressAvatar(file);
      setAvatarUrl(dataUrl);
      setAvatarChanged(true);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memuat foto", "error");
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl(null);
    setAvatarChanged(true);
  };

  const handleSave = async () => {
    const cleanName = name.trim();
    const cleanBio = bio.trim();
    if (cleanName.length < 2 || saving) return;
    setSaving(true);
    try {
      const payload: Parameters<typeof updateProfile>[0] = {
        name: cleanName,
        bio: cleanBio,
        phone: phone.trim(),
      };
      if (avatarChanged) payload.avatarUrl = avatarUrl;
      await updateProfile(payload);
      update(cleanName, cleanBio || profile.role);
      toast("Profil berhasil diperbarui");
      navigate("/akun");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui profil", "error");
      setSaving(false);
    }
  };

  return (
    <div className="page narrow">
      <PageHeader title="Ubah Profil" />
      <div className="card form-card">
        <div className="edit-avatar-box">
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="avatar big avatar-img" referrerPolicy="no-referrer" />
          ) : (
            <span className="avatar big" />
          )}
          <div className="edit-avatar-actions">
            <label className="notif-action-pill" style={{ cursor: "pointer" }}>
              <Camera size={14} /> Ganti Foto
              <input type="file" accept="image/*" hidden onChange={(e) => handlePickAvatar(e.target.files?.[0])} />
            </label>
            {avatarUrl && (
              <button type="button" className="icon-inline" onClick={handleRemoveAvatar} aria-label="Hapus foto profil" title="Hapus foto">
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <label className="label" htmlFor="nama">Nama lengkap</label>
        <input id="nama" className="field" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />

        <label className="label" htmlFor="peran">Peran / Bio</label>
        <input
          id="peran"
          className="field"
          maxLength={100}
          placeholder="Contoh: Petani Cabai & Tomat"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />

        <label className="label" htmlFor="hp">Nomor HP <small>(Opsional)</small></label>
        <input
          id="hp"
          className="field"
          type="tel"
          inputMode="tel"
          placeholder="08xxxxxxxxxx"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {user?.email && (
          <>
            <label className="label" htmlFor="email-ro">Email terdaftar</label>
            <input id="email-ro" className="field field-ro" value={user.email} readOnly />
          </>
        )}

        <button className="btn-green full" disabled={name.trim().length < 2 || saving} onClick={handleSave}>
          {saving ? <><Loader2 size={18} className="spin" /> Menyimpan…</> : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}
