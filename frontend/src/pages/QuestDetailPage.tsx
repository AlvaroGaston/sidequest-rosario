import { Link, useParams } from "react-router";
import {
  useCompleteQuestMutation,
  useDeleteCompletionMutation,
  useGetQuestQuery,
  useMyCompletionsQuery,
} from "../store/questsApi";
import { useAppDispatch } from "../store";
import { showToast } from "../store/uiSlice";
import { CATEGORY_INFO } from "../lib/quest-schema";
import { formatMinutes } from "../lib/levels";
import { errorMessage, errorStatus } from "../lib/errors";
import { useSession } from "../lib/auth-client";
import { CategoryBadge, Countdown, Spinner, Stars } from "../components/ui";
import { NotFoundPage } from "./NotFoundPage";

export function QuestDetailPage() {
  const { id = "" } = useParams();
  const dispatch = useAppDispatch();
  const { data: session, isPending } = useSession();
  const { data: quest, isLoading, error } = useGetQuestQuery(id);
  const { data: mine } = useMyCompletionsQuery(undefined, { skip: !session });
  const [completeQuest, completing] = useCompleteQuestMutation();
  const [deleteCompletion, undoing] = useDeleteCompletionMutation();

  const completion = mine?.items.find((c) => c.quest?.id === id) ?? null;
  const busy = completing.isLoading || undoing.isLoading;

  async function complete() {
    try {
      const c = await completeQuest(id).unwrap();
      dispatch(showToast(`¡Misión cumplida! +${c.xp} XP 🎉`));
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo registrar"), "error"));
    }
  }

  async function undo() {
    if (!completion) return;
    try {
      await deleteCompletion(completion.id).unwrap();
      dispatch(showToast("Se quitó la misión de tus completadas", "info"));
    } catch (e) {
      dispatch(showToast(errorMessage(e, "No se pudo deshacer"), "error"));
    }
  }

  if (isLoading) return <Spinner />;
  const status = errorStatus(error);
  if (status === 404 || status === 400) return <NotFoundPage />;
  if (error || !quest) return <div className="alert">No se pudo cargar la misión.</div>;

  const info = CATEGORY_INFO[quest.category];

  return (
    <article className="detail" style={{ "--cat": info.color } as React.CSSProperties}>
      <Link to="/quests" className="back-link">
        ← Volver al tablero
      </Link>
      <div className="detail-card">
        <div className="detail-art">
          {quest.imageUrl ? <img src={quest.imageUrl} alt={quest.title} /> : <span className="art-emoji big">{info.emoji}</span>}
        </div>
        <div className="detail-body">
          <div className="chips">
            <CategoryBadge category={quest.category} />
            {quest.isNight && <span className="badge night">🌙 Nocturna</span>}
            {!quest.isActive && <span className="badge inactive">Inactiva</span>}
          </div>
          <h1>{quest.title}</h1>
          <p className="detail-desc">{quest.description}</p>

          <dl className="stats">
            <div>
              <dt>Recompensa</dt>
              <dd className="xp-text">+{quest.xp} XP</dd>
            </div>
            <div>
              <dt>Dificultad</dt>
              <dd>
                <Stars value={quest.difficulty} />
              </dd>
            </div>
            <div>
              <dt>Duración</dt>
              <dd>⏱ {formatMinutes(quest.estimatedMinutes)}</dd>
            </div>
            <div>
              <dt>Barrio</dt>
              <dd>📍 {quest.neighborhood}</dd>
            </div>
          </dl>

          {quest.deadline && <Countdown deadline={quest.deadline} />}

          <div className="detail-actions">
            {isPending ? null : !session ? (
              <Link className="btn btn-lg" to={`/login?redirect=/quests/${quest.id}`}>
                Iniciá sesión para completar esta misión
              </Link>
            ) : completion ? (
              <>
                <span className="done-stamp big">✓ Misión completada</span>
                <button className="btn btn-ghost" onClick={undo} disabled={busy}>
                  Deshacer
                </button>
              </>
            ) : (
              <button className="btn btn-lg" onClick={complete} disabled={busy || !quest.isActive}>
                {completing.isLoading ? "Registrando..." : "✅ Completé esta misión"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
