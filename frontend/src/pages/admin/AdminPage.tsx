import { useState } from "react";
import { Link } from "react-router";
import { useDeleteQuestMutation, useListQuestsQuery } from "../../store/questsApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import type { Quest } from "../../lib/types";
import { errorMessage } from "../../lib/errors";
import { Pagination } from "../../components/Pagination";
import { CategoryBadge, Spinner, Stars } from "../../components/ui";

export function AdminPage() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data: result, error, isLoading } = useListQuestsQuery({ page, limit: 10, search, all: true });
  const [deleteQuest, { isLoading: deleting }] = useDeleteQuestMutation();
  const [toDelete, setToDelete] = useState<Quest | null>(null);

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await deleteQuest(toDelete.id).unwrap();
      dispatch(showToast(`Se eliminó "${toDelete.title}"`));
      setToDelete(null);
    } catch (e) {
      dispatch(showToast(errorMessage(e, "Error al eliminar"), "error"));
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>👑 Panel del Game Master</h1>
          <p className="muted">Publicá, editá y retirá misiones del tablero.</p>
        </div>
        <Link className="btn" to="/admin/quests/new">
          + Nueva misión
        </Link>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="🔍 Buscar..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {error && <div className="alert">{errorMessage(error)}</div>}
      {isLoading && <Spinner />}
      {result && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Misión</th>
                <th>Categoría</th>
                <th>Barrio</th>
                <th>Dificultad</th>
                <th>XP</th>
                <th>Estado</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {result.items.map((q) => (
                <tr key={q.id}>
                  <td>
                    <Link to={`/quests/${q.id}`}>{q.title}</Link>
                    {q.isNight && " 🌙"}
                  </td>
                  <td>
                    <CategoryBadge category={q.category} />
                  </td>
                  <td>{q.neighborhood}</td>
                  <td>
                    <Stars value={q.difficulty} />
                  </td>
                  <td className="xp-text">{q.xp}</td>
                  <td>{q.isActive ? <span className="pill on">Activa</span> : <span className="pill off">Inactiva</span>}</td>
                  <td className="row-actions">
                    <Link className="btn btn-ghost btn-sm" to={`/admin/quests/${q.id}/edit`}>
                      Editar
                    </Link>
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(q)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="muted center">
                    No hay misiones.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pagination page={result.page} totalPages={result.totalPages} onChange={setPage} />}

      {toDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="del-title">
          <div className="modal">
            <h2 id="del-title">¿Eliminar misión?</h2>
            <p>
              Vas a eliminar <strong>{toDelete.title}</strong>. También se borran los registros de quienes la completaron.
              Esta acción no se puede deshacer.
            </p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setToDelete(null)} disabled={deleting}>
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
