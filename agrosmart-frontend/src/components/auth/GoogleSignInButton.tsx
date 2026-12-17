import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getAuthConfig } from "../../services/authService";
import { useToast } from "../ui/Toast";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function GoogleSignInButton({
  onError,
  dividerText,
}: {
  onError: (msg: string) => void;
  dividerText?: string;
}) {
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const btnRef = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string | null>(
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GOOGLE_CLIENT_ID || null
  );

  useEffect(() => {
    let alive = true;
    getAuthConfig().then((cfg) => {
      if (!alive) return;
      if (cfg.googleClientId) setClientId(cfg.googleClientId);
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!clientId || !btnRef.current) return;

    let timer: number | undefined;
    const renderGoogleBtn = () => {
      const gsi = window.google?.accounts?.id;
      if (!gsi || !btnRef.current) return false;
      btnRef.current.innerHTML = "";
      gsi.initialize({
        client_id: clientId,
        callback: async (resp) => {
          if (!resp.credential) {
            onError("Login Google dibatalkan atau gagal.");
            return;
          }
          try {
            const u = await loginWithGoogle(resp.credential);
            toast(`Selamat datang, ${u.name}`);
          } catch (err) {
            onError(err instanceof Error ? err.message : "Gagal masuk dengan Google.");
          }
        },
      });
      gsi.renderButton(btnRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        locale: "id",
        width: Math.min(380, btnRef.current.offsetWidth || 340),
      });
      return true;
    };

    if (!renderGoogleBtn()) {
      timer = window.setInterval(() => {
        if (renderGoogleBtn() && timer) clearInterval(timer);
      }, 250);
    }
    return () => { if (timer) clearInterval(timer); };
  }, [clientId, loginWithGoogle, onError, toast]);

  // Sembunyikan tombol Google jika GOOGLE_CLIENT_ID belum dipasang di server
  if (!clientId) return null;

  return (
    <>
      <div ref={btnRef} className="google-gsi" />
      {dividerText && <div className="auth-divider"><span>{dividerText}</span></div>}
    </>
  );
}
