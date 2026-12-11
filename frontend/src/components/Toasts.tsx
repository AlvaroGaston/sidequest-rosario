import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { dismissToast, type Toast } from "../store/uiSlice";

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const t = setTimeout(() => dispatch(dismissToast(toast.id)), 4000);
    return () => clearTimeout(t);
  }, [dispatch, toast.id]);
  return (
    <div className={`toast-item ${toast.kind}`} role="status">
      <span>{toast.message}</span>
      <button aria-label="Cerrar" onClick={() => dispatch(dismissToast(toast.id))}>
        ×
      </button>
    </div>
  );
}

/** Notificaciones globales, leídas del slice `ui` del store de Redux. */
export function Toasts() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
