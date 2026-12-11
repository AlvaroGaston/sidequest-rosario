import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useListPlacesQuery } from "../store/placesApi";
import { PLACE_TYPES, PLACE_TYPE_INFO } from "../lib/place-schema";
import { errorMessage } from "../lib/errors";
import { PlaceCard } from "../components/PlaceCard";
import { Pagination } from "../components/Pagination";
import { Spinner } from "../components/ui";

export function PlacesPage() {
  const [params, setParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(params.get("search") ?? "");

  const page = Number(params.get("page") ?? 1);
  const search = params.get("search") ?? "";
  const type = params.get("type") ?? "";
  const minRating = params.get("minRating") ?? "";
  const openLate = params.get("openLate") === "true";

  const { data: result, error, isFetching } = useListPlacesQuery({ page, limit: 9, search, type, minRating, openLate });

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== search) updateParam("search", searchInput);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  }

  const hasFilters = search || type || minRating || openLate;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mapa de lugares</h1>
          <p className="muted">Bares, parques, museos y miradores donde se viven las misiones.</p>
        </div>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="🔍 Buscar lugar, dirección o barrio..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Buscar"
        />
        <select value={type} onChange={(e) => updateParam("type", e.target.value)} aria-label="Tipo">
          <option value="">Todos los tipos</option>
          {PLACE_TYPES.map((t) => (
            <option key={t} value={t}>
              {PLACE_TYPE_INFO[t].emoji} {PLACE_TYPE_INFO[t].label}
            </option>
          ))}
        </select>
        <select value={minRating} onChange={(e) => updateParam("minRating", e.target.value)} aria-label="Puntuación mínima">
          <option value="">Cualquier puntuación</option>
          {[3, 3.5, 4, 4.5, 5].map((r) => (
            <option key={r} value={r}>
              ★ {r}+
            </option>
          ))}
        </select>
        <label className="filter-check">
          <input type="checkbox" checked={openLate} onChange={(e) => updateParam("openLate", e.target.checked ? "true" : "")} />
          🌙 Abre tarde
        </label>
        {hasFilters && (
          <button
            className="btn btn-ghost"
            onClick={() => {
              setSearchInput("");
              setParams(new URLSearchParams());
            }}
          >
            Limpiar
          </button>
        )}
      </div>

      {error && <div className="alert">{errorMessage(error)}</div>}
      {!result && !error && <Spinner />}
      {result && (
        <div className={isFetching ? "is-refreshing" : undefined}>
          <p className="muted results-count">
            {result.total} {result.total === 1 ? "lugar encontrado" : "lugares encontrados"}
          </p>
          {result.items.length === 0 ? (
            <div className="empty-state">
              <div className="big-emoji">📍</div>
              <p>No hay lugares con esos filtros.</p>
            </div>
          ) : (
            <div className="quest-grid">
              {result.items.map((p) => (
                <PlaceCard key={p.id} place={p} />
              ))}
            </div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} onChange={(p) => updateParam("page", String(p))} />
        </div>
      )}
    </>
  );
}
