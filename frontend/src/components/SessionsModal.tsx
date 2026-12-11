import { useState } from "react";
import {
  useListUserSessionsQuery,
  useRevokeAllSessionsMutation,
  useRevokeSessionMutation,
  type AdminSession,
  type AdminUser,
} from "../store/adminApi";
import { useAppDispatch } from "../store";
import { showToast } from "../store/uiSlice";
import { errorMessage } from "../lib/errors";
import { ConfirmModal } from "./ConfirmModal";
import { Spinner } from "./ui";

/** Navegador legible a partir del user-agent. */
function describeAgent(ua?: string | null) {
  if (!ua) return "Dispositivo desconocido";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Navegador";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} en ${os}` : browser;
}

const fmt = (d: string | Date) => new Date(d).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });

interface Props {
  user: AdminUser;
  currentToken?: string;
  onClose: () => void;
}

/** Sesiones activas de un usuario, con opción de revocarlas (una o todas). */
export function SessionsModal({ user, currentToken, onClose }: Props) {
  const dispatch = useAppDispatch();
  const { data: sessions, isLoading, error } = useListUserSessionsQuery(user.id);
  const [revokeSession, revoking] = useRevokeSessionMutation();
  const [revokeAll, revokingAll] = useRevokeAllSessionsMutation();
  const [confirm, setConfirm] = useState<AdminSession | "all" | null>(null);

  async function doRevoke() {
    try {
      if (confirm === "all") {
        await revokeAll(user.id).unwrap();
        dispatch(showToast(`Se cerraron todas las sesiones de ${user.name}`));
      } else if (confirm) {
        await revokeSession({ userId: user.id, sessionToken: confirm.token }).unwrap();
        dispatch(showToast("Sesión revocada"));
      }
      setConfirm(null);
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo revocar"), "error"));
    }
  }

  if (confirm) {
    return (
      <ConfirmModal
        title={confirm === "all" ? "¿Cerrar todas las sesiones?" : "¿Revocar esta sesión?"}
        onCancel={() => setConfirm(null)}
        busy={revoking.isLoading || revokingAll.isLoading}
        actions={[{ label: "Sí, revocar", variant: "danger", onClick: doRevoke }]}
      >
        <p>
          {confirm === "all"
            ? `${user.name} va a tener que volver a iniciar sesión en todos sus dispositivos.`
            : `Se cierra la sesión de ${user.name} en ${describeAgent(confirm.userAgent)}.`}
        </p>
      </ConfirmModal>
    );
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sessions-title" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-wide">
        <h2 id="sessions-title">🔐 Sesiones de {user.name}</h2>
        <p className="muted">{user.email}</p>
        {isLoading && <Spinner />}
        {error && <div className="alert">{errorMessage(error)}</div>}
        {sessions && sessions.length === 0 && <p className="muted">No tiene sesiones activas.</p>}
        {sessions && sessions.length > 0 && (
          <ul className="session-list">
            {sessions.map((s) => (
              <li key={s.id}>
                <div>
                  <strong>
                    {describeAgent(s.userAgent)} {s.token === currentToken && <span className="pill on">esta sesión</span>}
                  </strong>
                  <p className="muted">
                    Inicio: {fmt(s.createdAt)} · Vence: {fmt(s.expiresAt)}
                    {s.ipAddress ? ` · IP ${s.ipAddress}` : ""}
                  </p>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => setConfirm(s)} disabled={s.token === currentToken}>
                  Revocar
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>
            Cerrar
          </button>
          {sessions && sessions.length > 0 && user.id !== undefined && (
            <button className="btn btn-danger" onClick={() => setConfirm("all")} disabled={sessions.some((s) => s.token === currentToken)}>
              Revocar todas
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
