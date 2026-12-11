import { Link } from "react-router";
import { useRandomQuestQuery, useRankingQuery } from "../store/questsApi";
import { QuestCard } from "../components/QuestCard";
import { Spinner } from "../components/ui";
import { getLevel } from "../lib/levels";

export function HomePage() {
  const featured = useRandomQuestQuery();
  const ranking = useRankingQuery(5);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Misiones secundarias de la vida real</p>
        <h1>¿Qué misión hacés hoy?</h1>
        <p className="hero-sub">
          Lomitos legendarios, atardeceres en la costanera y noches de pizza y fainá. Completá misiones por Rosario,
          sumá XP y convertite en <strong>Leyenda rosarina</strong>.
        </p>
        <div className="hero-actions">
          <Link to="/quests" className="btn btn-lg">
            Ver todas las misiones
          </Link>
          <button className="btn btn-ghost btn-lg" onClick={() => featured.refetch()} disabled={featured.isFetching}>
            🎲 Otra misión al azar
          </button>
        </div>
      </section>

      <div className="home-grid">
        <section>
          <h2 className="section-title">⭐ Misión destacada</h2>
          {featured.isLoading ? (
            <Spinner />
          ) : featured.data ? (
            <QuestCard quest={featured.data} />
          ) : (
            <p className="muted">Todavía no hay misiones publicadas.</p>
          )}
        </section>
        <section>
          <h2 className="section-title">🏆 Top 5 jugadores</h2>
          {ranking.isLoading ? (
            <Spinner />
          ) : !ranking.data?.length ? (
            <p className="muted">Nadie completó misiones todavía. ¡Sé el primero!</p>
          ) : (
            <ol className="ranking">
              {ranking.data.map((r, i) => (
                <li key={r.userId} className={`rank-${i + 1}`}>
                  <span className="rank-pos">{["🥇", "🥈", "🥉"][i] ?? `#${i + 1}`}</span>
                  <span className="rank-name">
                    {r.name}
                    <small>
                      {getLevel(r.totalXp).name} · {r.completed} misiones
                    </small>
                  </span>
                  <span className="rank-xp">{r.totalXp} XP</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
