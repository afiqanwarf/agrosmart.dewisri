import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Kalau sudah login (atau baru saja berhasil), pindah ke halaman tujuan
  useEffect(() => { if (user) navigate(from, { replace: true }); }, [user, from, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(identifier, password);
      toast(`Selamat datang, ${u.name}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setIdentifier("081234567890");
    setPassword("123456");
    setError("");
  };

  return (
    <AuthShell
      mode="login"
      title="Selamat Datang Kembali"
      subtitle="Masuk untuk memantau tanaman dan hasil diagnosis Anda"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="label" htmlFor="identifier">Email (Gmail) atau Nomor HP</label>
        <div className="auth-input-wrap">
          <Mail size={18} className="auth-input-ico" />
          <input
            id="identifier"
            className="auth-input"
            type="text"
            autoComplete="username"
            placeholder="nama@gmail.com atau 08xxxxxxxxxx"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
        </div>

        <label className="label" htmlFor="password">Kata sandi</label>
        <div className="auth-input-wrap">
          <Lock size={18} className="auth-input-ico" />
          <input
            id="password"
            className="auth-input"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="auth-pw-toggle"
            onClick={() => setShow(!show)}
            aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <button type="submit" className="btn-green full auth-submit" disabled={loading || !identifier.trim() || !password}>
          {loading ? <><Loader2 className="spin" size={18} /> Memproses…</> : "Masuk"}
        </button>
      </form>

      <GoogleSignInButton onError={setError} dividerText="atau lanjutkan dengan" />

      <div className="auth-footer">
        <p className="auth-switch">Belum punya akun? <Link to="/daftar">Daftar sekarang</Link></p>
        {import.meta.env.DEV && (
          <button type="button" className="auth-demo-btn" onClick={fillDemo}>
            Isi akun demo (081234567890)
          </button>
        )}
      </div>
    </AuthShell>
  );
}
