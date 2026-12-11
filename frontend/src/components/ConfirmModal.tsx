import { useEffect, type ReactNode } from "react";

export interface ModalAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "danger" | "ghost";
}

interface Props {
  title: string;
  children: ReactNode;
  /** Acciones de confirmación (además de "Cancelar"). */
  actions: ModalAction[];
  onCancel: () => void;
  busy?: boolean;
}

/** Ventana modal de confirmación: se usa antes de toda eliminación (Cancelar / Confirmar). */
export function ConfirmModal({ title, children, actions, onCancel, busy = false }: Props) {
  // Escape cierra el modal.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, busy]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => e.target === e.currentTarget && !busy && onCancel()}
    >
      <div className="modal">
        <h2 id="modal-title">{title}</h2>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy} autoFocus>
            Cancelar
          </button>
          {actions.map((a) => (
            <button
              key={a.label}
              className={`btn ${a.variant === "danger" ? "btn-danger" : a.variant === "ghost" ? "btn-ghost" : ""}`}
              onClick={a.onClick}
              disabled={busy}
            >
              {busy ? "Procesando..." : a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
