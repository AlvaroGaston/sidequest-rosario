import type { Reward, RewardProgress } from "../lib/types";
import { RARITY_INFO, requirementText } from "../lib/reward-schema";

export function RarityBadge({ rarity }: { rarity: Reward["rarity"] }) {
  const info = RARITY_INFO[rarity];
  return (
    <span className="badge" style={{ "--cat": info.color } as React.CSSProperties}>
      {info.label}
    </span>
  );
}

/** Tarjeta de logro. Si recibe progreso (usuario logueado), muestra si está desbloqueado. */
export function RewardCard({ reward }: { reward: Reward | RewardProgress }) {
  const info = RARITY_INFO[reward.rarity];
  const progress = "progress" in reward ? reward : null;
  const locked = progress ? !progress.unlocked : false;
  return (
    <div
      className={`reward-card${locked ? " locked" : ""}${progress?.unlocked ? " unlocked" : ""}`}
      style={{ "--cat": info.color } as React.CSSProperties}
    >
      <div className="reward-icon" aria-hidden>
        {reward.icon}
      </div>
      <div className="reward-body">
        <RarityBadge rarity={reward.rarity} />
        <h3>{reward.isSecret && locked ? "???" : reward.name}</h3>
        <p className="muted">{reward.description}</p>
        <p className="reward-req">🎯 {requirementText(reward)}</p>
        {reward.availableUntil && (
          <p className="season">🗓️ Disponible hasta {new Date(reward.availableUntil).toLocaleDateString("es-AR")}</p>
        )}
        {progress && (
          <div className="mini-bar" aria-label={`Progreso ${Math.round(progress.progress * 100)}%`}>
            <div style={{ width: `${progress.progress * 100}%` }} />
          </div>
        )}
        {progress?.unlocked && <span className="done-stamp">✓ Desbloqueado</span>}
      </div>
    </div>
  );
}
