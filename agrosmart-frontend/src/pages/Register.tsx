import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) navigate("/", { replace: true }); }, [user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Kata sandi minimal 6 karakter."); return; }
    setLoading(true);
    try {
      const u = await register({ name, email, password });
      toast(`Akun dibuat. Selamat datang, ${u.name}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
      setLoading(false);
    }
  };

  return (
    <AuthShell
      mode="register"
      title="Buat Akun Baru"
      subtitle="Daftar cepat untuk memantau kebun bersama KWT Dewi Sri"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="label" htmlFor="name">Nama lengkap</label>
        <div className="auth-input-wrap">
          <User size={18} className="auth-input-ico" />
          <input
            id="name"
            className="auth-input"
            autoComplete="name"
            placeholder="Nama lengkap Anda"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <label className="label" htmlFor="email">Email (Gmail)</label>
        <div className="auth-input-wrap">
          <Mail size={18} className="auth-input-ico" />
          <input
            id="email"
            className="auth-input"
            type="email"
            autoComplete="email"
            placeholder="nama@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <label className="label" htmlFor="password">Kata sandi</label>
        <div className="auth-input-wrap">
          <Lock size={18} className="auth-input-ico" />
          <input
            id="password"
            className="auth-input"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimal 6 karakter"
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

        <button type="submit" className="btn-green full auth-submit" disabled={loading || !name.trim() || !email.trim() || !password}>
          {loading ? <><Loader2 className="spin" size={18} /> Memproses…</> : "Buat Akun"}
        </button>
      </form>

      <GoogleSignInButton onError={setError} dividerText="atau daftar dengan" />

      <div className="auth-footer">
        <p className="auth-switch">Sudah punya akun? <Link to="/masuk">Masuk di sini</Link></p>
      </div>
    </AuthShell>
  );
}
