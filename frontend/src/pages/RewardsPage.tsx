import { useState } from "react";
import { Link } from "react-router";
import { useListRewardsQuery, useMyRewardsQuery } from "../store/rewardsApi";
import { RARITIES, RARITY_INFO } from "../lib/reward-schema";
import { useSession } from "../lib/auth-client";
import { errorMessage } from "../lib/errors";
import { RewardCard } from "../components/RewardCard";
import { Pagination } from "../components/Pagination";
import { Spinner } from "../components/ui";

/** Logros: el público ve el catálogo paginado; un usuario logueado ve además su progreso. */
export function RewardsPage() {
  const { data: session, isPending } = useSession();
  const [page, setPage] = useState(1);
  const [rarity, setRarity] = useState("");

  const catalog = useListRewardsQuery({ page, limit: 9, rarity }, { skip: isPending || !!session });
  const mine = useMyRewardsQuery(undefined, { skip: isPending || !session });

  const mineItems = mine.data?.items.filter((r) => !rarity || r.rarity === rarity);
  const loading = isPending || catalog.isLoading || mine.isLoading;
  const error = catalog.error ?? mine.error;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Logros</h1>
          <p className="muted">Completá misiones y juntá XP para desbloquear insignias.</p>
        </div>
        {mine.data && (
          <div className="reward-summary">
            🏅 <strong>{mine.data.unlocked}</strong> de {mine.data.items.length} desbloqueados
          </div>
        )}
      </div>

      <div className="filters">
        <select
          value={rarity}
          onChange={(e) => {
            setRarity(e.target.value);
            setPage(1);
          }}
          aria-label="Rareza"
        >
          <option value="">Todas las rarezas</option>
          {RARITIES.map((r) => (
            <option key={r} value={r}>
              {RARITY_INFO[r].label}
            </option>
          ))}
        </select>
        {!session && !isPending && (
          <p className="muted filter-hint">
            <Link to="/login?redirect=/logros">Iniciá sesión</Link> para ver tu progreso.
          </p>
        )}
      </div>

      {error && <div className="alert">{errorMessage(error)}</div>}
      {loading && <Spinner />}

      {mineItems && (
        <div className="reward-grid">
          {mineItems.map((r) => (
            <RewardCard key={r.id} reward={r} />
          ))}
        </div>
      )}

      {catalog.data && (
        <>
          {catalog.data.items.length === 0 ? (
            <div className="empty-state">
              <div className="big-emoji">🏅</div>
              <p>No hay logros con ese filtro.</p>
            </div>
          ) : (
            <div className="reward-grid">
              {catalog.data.items.map((r) => (
                <RewardCard key={r.id} reward={r} />
              ))}
            </div>
          )}
          <Pagination page={catalog.data.page} totalPages={catalog.data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}
