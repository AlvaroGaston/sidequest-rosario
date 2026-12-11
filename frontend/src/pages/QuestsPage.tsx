import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useListQuestsQuery, useMyCompletionsQuery, useNeighborhoodsQuery } from "../store/questsApi";
import { CATEGORIES, CATEGORY_INFO } from "../lib/quest-schema";
import { useSession } from "../lib/auth-client";
import { errorMessage } from "../lib/errors";
import { QuestCard } from "../components/QuestCard";
import { Pagination } from "../components/Pagination";
import { Spinner } from "../components/ui";

export function QuestsPage() {
  const [params, setParams] = useSearchParams();
  const { data: session } = useSession();
  const [searchInput, setSearchInput] = useState(params.get("search") ?? "");

  const page = Number(params.get("page") ?? 1);
  const search = params.get("search") ?? "";
  const category = params.get("category") ?? "";
  const neighborhood = params.get("neighborhood") ?? "";
  const difficulty = params.get("difficulty") ?? "";

  const { data: result, isFetching, error } = useListQuestsQuery({
    page,
    limit: 9,
    search,
    category,
    neighborhood,
    difficulty,
  });
  const { data: neighborhoods = [] } = useNeighborhoodsQuery();
  const { data: mine } = useMyCompletionsQuery(undefined, { skip: !session });
  const completedIds = useMemo(
    () => new Set((mine?.items ?? []).map((c) => c.quest?.id).filter(Boolean) as string[]),
    [mine],
  );

  // Búsqueda con debounce de 400 ms.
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

  function clearFilters() {
    setSearchInput("");
    setParams(new URLSearchParams());
  }

  const hasFilters = search || category || neighborhood || difficulty;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Tablero de misiones</h1>
          <p className="muted">Elegí tu próxima aventura por Rosario.</p>
        </div>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="🔍 Buscar misión, lugar o barrio..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Buscar"
        />
        <select value={category} onChange={(e) => updateParam("category", e.target.value)} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_INFO[c].emoji} {CATEGORY_INFO[c].label}
            </option>
          ))}
        </select>
        <select value={neighborhood} onChange={(e) => updateParam("neighborhood", e.target.value)} aria-label="Barrio">
          <option value="">Todos los barrios</option>
          {neighborhoods.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <select value={difficulty} onChange={(e) => updateParam("difficulty", e.target.value)} aria-label="Dificultad">
          <option value="">Cualquier dificultad</option>
          {[1, 2, 3, 4, 5].map((d) => (
            <option key={d} value={d}>
              {"★".repeat(d)}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button className="btn btn-ghost" onClick={clearFilters}>
            Limpiar
          </button>
        )}
      </div>

      {error && <div className="alert">{errorMessage(error)}</div>}
      {!result && !error && <Spinner />}

      {result && (
        <div className={isFetching ? "is-refreshing" : undefined}>
          <p className="muted results-count">
            {result.total} {result.total === 1 ? "misión encontrada" : "misiones encontradas"}
          </p>
          {result.items.length === 0 ? (
            <div className="empty-state">
              <div className="big-emoji">🗺️</div>
              <p>No hay misiones con esos filtros.</p>
            </div>
          ) : (
            <div className="quest-grid">
              {result.items.map((q) => (
                <QuestCard key={q.id} quest={q} completed={completedIds.has(q.id)} />
              ))}
            </div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} onChange={(p) => updateParam("page", String(p))} />
        </div>
      )}
    </>
  );
}
