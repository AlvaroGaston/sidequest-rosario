import { useState } from "react";
import { Link } from "react-router";
import { useDeletePlaceMutation, useListPlacesQuery, useRestorePlaceMutation } from "../../store/placesApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import type { Place } from "../../lib/types";
import { priceLabel } from "../../lib/place-schema";
import { errorMessage } from "../../lib/errors";
import { AdminTabs } from "../../components/AdminTabs";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Pagination } from "../../components/Pagination";
import { PlaceTypeBadge, Rating } from "../../components/PlaceCard";
import { Spinner } from "../../components/ui";

export function AdminPlacesPage() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [trash, setTrash] = useState(false);
  const { data: result, error, isLoading } = useListPlacesQuery({ page, limit: 10, search, deleted: trash });
  const [deletePlace, { isLoading: deleting }] = useDeletePlaceMutation();
  const [restorePlace] = useRestorePlaceMutation();
  const [toDelete, setToDelete] = useState<Place | null>(null);

  async function remove(hard: boolean) {
    if (!toDelete) return;
    try {
      await deletePlace({ id: toDelete.id, hard }).unwrap();
      dispatch(showToast(hard ? `"${toDelete.name}" se eliminó definitivamente` : `"${toDelete.name}" se movió a la papelera`));
      setToDelete(null);
    } catch (e) {
      dispatch(showToast(errorMessage(e, "Error al eliminar"), "error"));
    }
  }

  async function restore(p: Place) {
    try {
      await restorePlace(p.id).unwrap();
      dispatch(showToast(`"${p.name}" se restauró`));
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo restaurar"), "error"));
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>📍 Lugares</h1>
          <p className="muted">Bares, parques y miradores donde se viven las misiones.</p>
        </div>
        <Link className="btn" to="/admin/lugares/new">
          + Nuevo lugar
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
                <th>Lugar</th>
                <th>Tipo</th>
                <th>Barrio</th>
                <th>Puntuación</th>
                <th>Precio</th>
                <th>Abre tarde</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {result.items.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link to={`/lugares/${p.id}`}>{p.name}</Link>
                  </td>
                  <td>
                    <PlaceTypeBadge type={p.type} />
                  </td>
                  <td>{p.neighborhood}</td>
                  <td>
                    <Rating value={p.rating} />
                  </td>
                  <td className="xp-text">{priceLabel(p.priceLevel)}</td>
                  <td>{p.openLate ? "🌙 Sí" : "No"}</td>
                  <td className="row-actions">
                    {trash ? (
                      <button className="btn btn-ghost btn-sm" onClick={() => restore(p)}>
                        Restaurar
                      </button>
                    ) : (
                      <Link className="btn btn-ghost btn-sm" to={`/admin/lugares/${p.id}/edit`}>
                        Editar
                      </Link>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(p)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="muted center">
                    {trash ? "La papelera está vacía." : "No hay lugares."}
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
          title={trash ? "¿Eliminar definitivamente?" : "¿Eliminar lugar?"}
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
            <strong>{toDelete.name}</strong>
          </p>
          {!trash && (
            <p className="muted">
              <strong>Mover a la papelera</strong> (baja lógica): deja de verse en el mapa, pero se puede restaurar.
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
