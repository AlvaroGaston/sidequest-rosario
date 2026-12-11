import { useState } from "react";
import { Link } from "react-router";
import { useDeleteCompletionMutation, useMyCompletionsQuery } from "../store/questsApi";
import { useAppDispatch } from "../store";
import { showToast } from "../store/uiSlice";
import type { Completion } from "../lib/types";
import { useSession } from "../lib/auth-client";
import { errorMessage } from "../lib/errors";
import { CategoryBadge, Spinner, XpBar } from "../components/ui";
import { ConfirmModal } from "../components/ConfirmModal";
import { useMyRewardsQuery } from "../store/rewardsApi";

export function ProfilePage() {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const { data, isLoading, error } = useMyCompletionsQuery();
  const { data: rewards } = useMyRewardsQuery();
  const unlocked = rewards?.items.filter((r) => r.unlocked) ?? [];
  const [deleteCompletion, { isLoading: removing }] = useDeleteCompletionMutation();
  const [toRemove, setToRemove] = useState<Completion | null>(null);

  async function remove() {
    if (!toRemove) return;
    try {
      await deleteCompletion(toRemove.id).unwrap();
      setToRemove(null);
      dispatch(showToast("Misión quitada de tus completadas", "info"));
    } catch (e) {
      dispatch(showToast(errorMessage(e), "error"));
    }
  }

  const items = data?.items;

  return (
    <>
      <div className="profile-head">
        <div className="avatar">{session?.user.name?.[0]?.toUpperCase() ?? "?"}</div>
        <div>
          <h1>{session?.user.name}</h1>
          <p className="muted">
            {session?.user.email} · rol <strong>{session?.user.role ?? "user"}</strong>
          </p>
        </div>
      </div>

      <XpBar xp={data?.totalXp ?? 0} />

      <h2 className="section-title">
        🏅 Mis logros{" "}
        <small className="muted">
          ({unlocked.length} de {rewards?.items.length ?? 0}) · <Link to="/logros">ver todos</Link>
        </small>
      </h2>
      {unlocked.length === 0 ? (
        <p className="muted">Todavía no desbloqueaste logros. ¡Completá tu primera misión!</p>
      ) : (
        <div className="badge-row">
          {unlocked.map((r) => (
            <span key={r.id} className="badge-pill" title={r.description}>
              {r.icon} {r.name}
            </span>
          ))}
        </div>
      )}

      <h2 className="section-title">📜 Mis misiones completadas</h2>
      {error && <div className="alert">{errorMessage(error)}</div>}
      {isLoading && <Spinner />}
      {items && items.length === 0 && (
        <div className="empty-state">
          <div className="big-emoji">🎒</div>
          <p>Todavía no completaste ninguna misión.</p>
          <Link className="btn" to="/quests">
            Buscar una misión
          </Link>
        </div>
      )}
      {items && items.length > 0 && (
        <ul className="completion-list">
          {items.map((c) => (
            <li key={c.id}>
              <div>
                {c.quest ? (
                  <>
                    <Link to={`/quests/${c.quest.id}`}>
                      <strong>{c.quest.title}</strong>
                    </Link>{" "}
                    <CategoryBadge category={c.quest.category} />
                  </>
                ) : (
                  <strong>Misión eliminada</strong>
                )}
                <p className="muted">Completada el {new Date(c.createdAt).toLocaleDateString("es-AR")}</p>
              </div>
              <span className="xp-text">+{c.xp} XP</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setToRemove(c)}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}
      {toRemove && (
        <ConfirmModal
          title="¿Quitar de tus completadas?"
          onCancel={() => setToRemove(null)}
          busy={removing}
          actions={[{ label: "Sí, quitar", variant: "danger", onClick: remove }]}
        >
          <p>
            Vas a quitar <strong>{toRemove.quest?.title ?? "esta misión"}</strong> y perder <strong>{toRemove.xp} XP</strong>.
          </p>
        </ConfirmModal>
      )}
    </>
  );
}
