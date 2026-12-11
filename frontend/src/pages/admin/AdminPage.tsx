import { useState } from "react";
import { Link } from "react-router";
import { useDeleteQuestMutation, useListQuestsQuery, useRestoreQuestMutation } from "../../store/questsApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import type { Quest } from "../../lib/types";
import { errorMessage } from "../../lib/errors";
import { AdminTabs } from "../../components/AdminTabs";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Pagination } from "../../components/Pagination";
import { CategoryBadge, Spinner, Stars } from "../../components/ui";

export function AdminPage() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [trash, setTrash] = useState(false);
  const { data: result, error, isLoading } = useListQuestsQuery({
    page,
    limit: 10,
    search,
    all: !trash,
    deleted: trash,
  });
  const [deleteQuest, { isLoading: deleting }] = useDeleteQuestMutation();
  const [restoreQuest] = useRestoreQuestMutation();
  const [toDelete, setToDelete] = useState<Quest | null>(null);

  async function remove(hard: boolean) {
    if (!toDelete) return;
    try {
      await deleteQuest({ id: toDelete.id, hard }).unwrap();
      dispatch(
        showToast(hard ? `"${toDelete.title}" se eliminó definitivamente` : `"${toDelete.title}" se movió a la papelera`),
      );
      setToDelete(null);
    } catch (e) {
      dispatch(showToast(errorMessage(e, "Error al eliminar"), "error"));
    }
  }

  async function restore(q: Quest) {
    try {
      await restoreQuest(q.id).unwrap();
      dispatch(showToast(`"${q.title}" se restauró`));
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo restaurar"), "error"));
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

      <AdminTabs
        trash={trash}
        onChange={(t) => {
          setTrash(t);
          setPage(1);
        }}
      />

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
                  <td>
                    {q.deletedAt ? (
                      <span className="pill off">De baja</span>
                    ) : q.isActive ? (
                      <span className="pill on">Activa</span>
                    ) : (
                      <span className="pill off">Inactiva</span>
                    )}
                  </td>
                  <td className="row-actions">
                    {trash ? (
                      <button className="btn btn-ghost btn-sm" onClick={() => restore(q)}>
                        Restaurar
                      </button>
                    ) : (
                      <Link className="btn btn-ghost btn-sm" to={`/admin/quests/${q.id}/edit`}>
                        Editar
                      </Link>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(q)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="muted center">
                    {trash ? "La papelera está vacía." : "No hay misiones."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pagination page={result.page} totalPages={result.totalPages} onChange={setPage} />}

      {toDelete && (
        <ConfirmModal
          title={trash ? "¿Eliminar definitivamente?" : "¿Eliminar misión?"}
          onCancel={() => setToDelete(null)}
          busy={deleting}
          actions={
            trash
              ? [{ label: "Eliminar definitivamente", variant: "danger", onClick: () => remove(true) }]
              : [
                  { label: "Mover a la papelera", variant: "ghost", onClick: () => remove(false) },
                  { label: "Eliminar definitivamente", variant: "danger", onClick: () => remove(true) },
                ]
          }
        >
          <p>
            <strong>{toDelete.title}</strong>
          </p>
          {!trash && (
            <p className="muted">
              <strong>Mover a la papelera</strong> (baja lógica): deja de verse en el tablero, pero se puede restaurar y se
              conservan los registros de quienes la completaron.
            </p>
          )}
          <p className="muted">
            <strong>Eliminar definitivamente</strong> (baja física): borra la misión de la base de datos junto con sus
            registros. No se puede deshacer.
          </p>
        </ConfirmModal>
      )}
    </>
  );
}
