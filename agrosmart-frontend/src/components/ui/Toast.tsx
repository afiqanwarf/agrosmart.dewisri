import { CheckCircle2, Info, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

export type ToastType = "success" | "info" | "error";
export type ShowToast = (text: string, type?: ToastType) => void;
interface ToastItem { id: number; text: string; type: ToastType }

const ToastContext = createContext<ShowToast>(() => {});
export const useToast = () => useContext(ToastContext);

const icons = { success: CheckCircle2, info: Info, error: XCircle };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const show = useCallback<ShowToast>((text, type = "success") => {
    const id = Date.now() + Math.random();
    setItems((cur) => [...cur, { id, text, type }]);
    setTimeout(() => setItems((cur) => cur.filter((t) => t.id !== id)), 2500);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {items.map((t) => {
          const Icon = icons[t.type];
          return <div key={t.id} className={`toast ${t.type}`}><Icon size={18} /> {t.text}</div>;
        })}
      </div>
    </ToastContext.Provider>
  );
}