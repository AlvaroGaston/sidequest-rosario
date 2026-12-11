import { useState } from "react";
import { Link } from "react-router";
import { useDeleteRewardMutation, useListRewardsQuery, useRestoreRewardMutation } from "../../store/rewardsApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import type { Reward } from "../../lib/types";
import { requirementText } from "../../lib/reward-schema";
import { errorMessage } from "../../lib/errors";
import { AdminTabs } from "../../components/AdminTabs";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Pagination } from "../../components/Pagination";
import { RarityBadge } from "../../components/RewardCard";
import { Spinner } from "../../components/ui";

export function AdminRewardsPage() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [trash, setTrash] = useState(false);
  const { data: result, error, isLoading } = useListRewardsQuery({ page, limit: 10, search, deleted: trash });
  const [deleteReward, { isLoading: deleting }] = useDeleteRewardMutation();
  const [restoreReward] = useRestoreRewardMutation();
  const [toDelete, setToDelete] = useState<Reward | null>(null);

  async function remove(hard: boolean) {
    if (!toDelete) return;
    try {
      await deleteReward({ id: toDelete.id, hard }).unwrap();
      dispatch(showToast(hard ? `"${toDelete.name}" se eliminó definitivamente` : `"${toDelete.name}" se movió a la papelera`));
      setToDelete(null);
    } catch (e) {
      dispatch(showToast(errorMessage(e, "Error al eliminar"), "error"));
    }
  }

  async function restore(r: Reward) {
    try {
      await restoreReward(r.id).unwrap();
      dispatch(showToast(`"${r.name}" se restauró`));
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo restaurar"), "error"));
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>🏅 Logros</h1>
          <p className="muted">Insignias que se desbloquean con XP y misiones completadas.</p>
        </div>
        <Link className="btn" to="/admin/logros/new">
          + Nuevo logro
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
                <th>Logro</th>
                <th>Rareza</th>
                <th>Requisito</th>
                <th>Secreto</th>
                <th>Disponible hasta</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {result.items.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.icon} {r.name}
                  </td>
                  <td>
                    <RarityBadge rarity={r.rarity} />
                  </td>
                  <td>{requirementText(r)}</td>
                  <td>{r.isSecret ? "🤫 Sí" : "No"}</td>
                  <td>{r.availableUntil ? new Date(r.availableUntil).toLocaleDateString("es-AR") : "—"}</td>
                  <td className="row-actions">
                    {trash ? (
                      <button className="btn btn-ghost btn-sm" onClick={() => restore(r)}>
                        Restaurar
                      </button>
                    ) : (
                      <Link className="btn btn-ghost btn-sm" to={`/admin/logros/${r.id}/edit`}>
                        Editar
                      </Link>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(r)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted center">
                    {trash ? "La papelera está vacía." : "No hay logros."}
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
          title={trash ? "¿Eliminar definitivamente?" : "¿Eliminar logro?"}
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
            <strong>
              {toDelete.icon} {toDelete.name}
            </strong>
          </p>
          {!trash && (
            <p className="muted">
              <strong>Mover a la papelera</strong> (baja lógica): deja de mostrarse a los jugadores, pero se puede restaurar.
            </p>
          )}
          <p className="muted">
            <strong>Eliminar definitivamente</strong> (baja física): lo borra de la base de datos. No se puede deshacer.
          </p>
        </ConfirmModal>
      )}
    </>
  );
}
