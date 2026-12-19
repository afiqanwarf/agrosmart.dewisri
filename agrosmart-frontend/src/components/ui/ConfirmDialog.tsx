import { createPortal } from "react-dom";

interface Props {
  open: boolean; title: string; text: string; confirmLabel: string;
  onConfirm: () => void; onCancel: () => void;
}

export default function ConfirmDialog({ open, title, text, confirmLabel, onConfirm, onCancel }: Props) {
  if (!open) return null;
  return createPortal(
    <div className="overlay" onClick={onCancel}>
      <div className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="dialog-actions">
          <button className="btn-ghost" onClick={onCancel}>Batal</button>
          <button className="btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
