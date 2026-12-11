import { useState } from "react";
import { useSession } from "../../lib/auth-client";
import { useListUsersQuery, useSetRoleMutation, type AdminUser } from "../../store/adminApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import { errorMessage } from "../../lib/errors";
import { SessionsModal } from "../../components/SessionsModal";
import { Spinner } from "../../components/ui";

/** Usuarios, roles y sesiones activas (plugin admin de Better Auth). */
export function AdminUsersPage() {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const { data: users, isLoading, error } = useListUsersQuery();
  const [setRole, { isLoading: saving, originalArgs }] = useSetRoleMutation();
  const [sessionsOf, setSessionsOf] = useState<AdminUser | null>(null);

  async function changeRole(user: AdminUser, role: "user" | "admin") {
    try {
      await setRole({ userId: user.id, role }).unwrap();
      dispatch(showToast(`${user.name} ahora es ${role}`));
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo cambiar el rol"), "error"));
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>👥 Usuarios y sesiones</h1>
          <p className="muted">Asigná quién puede ser Game Master y controlá las sesiones abiertas.</p>
        </div>
      </div>
      {error && <div className="alert">{errorMessage(error)}</div>}
      {isLoading && <Spinner />}
      {users && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Alta</th>
                <th>Rol</th>
                <th aria-label="Sesiones" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isMe = u.id === session?.user.id;
                return (
                  <tr key={u.id}>
                    <td>
                      {u.name} {isMe && <span className="pill on">vos</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString("es-AR")}</td>
                    <td>
                      <select
                        value={u.role ?? "user"}
                        disabled={isMe || (saving && originalArgs?.userId === u.id)}
                        title={isMe ? "No podés quitarte el rol de admin a vos mismo" : undefined}
                        onChange={(e) => changeRole(u, e.target.value as "user" | "admin")}
                        aria-label={`Rol de ${u.name}`}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => setSessionsOf(u)}>
                        🔐 Sesiones
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {sessionsOf && (
        <SessionsModal user={sessionsOf} currentToken={session?.session.token} onClose={() => setSessionsOf(null)} />
      )}
    </>
  );
}
