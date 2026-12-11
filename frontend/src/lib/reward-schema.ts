import { z } from "zod";
import { CATEGORIES } from "./quest-schema";

// Mismas reglas que backend/src/schemas/reward.schema.ts, adaptadas al formulario.
export const RARITIES = ["comun", "raro", "epico", "legendario"] as const;
export type Rarity = (typeof RARITIES)[number];

export const RARITY_INFO: Record<Rarity, { label: string; color: string }> = {
  comun: { label: "Común", color: "#9aa4b8" },
  raro: { label: "Raro", color: "#3d9bff" },
  epico: { label: "Épico", color: "#b06bff" },
  legendario: { label: "Legendario", color: "#ffc83d" },
};

const int = (label: string, min: number, max: number) =>
  z
    .number({ error: `${label} tiene que ser un número` })
    .int(`${label} tiene que ser un número entero`)
    .min(min, `Mínimo ${min}`)
    .max(max, `Máximo ${max}`);

export const makeRewardFormSchema = (isNew: boolean) =>
  z
    .object({
      name: z.string().trim().min(3, "Mínimo 3 caracteres").max(60, "Máximo 60 caracteres"),
      description: z.string().trim().min(10, "Mínimo 10 caracteres").max(300, "Máximo 300 caracteres"),
      icon: z.string().trim().min(1, "Elegí un emoji").max(8, "Usá un solo emoji"),
      rarity: z.enum(RARITIES, { error: "Elegí una rareza" }),
      requiredXp: int("La XP requerida", 0, 100000),
      requiredQuests: int("La cantidad de misiones", 0, 500),
      category: z.union([z.enum(CATEGORIES), z.literal("")]),
      isSecret: z.boolean(),
      availableUntil: z
        .string()
        .refine(
          (v) => !isNew || !v || new Date(`${v}T23:59:59`).getTime() > Date.now(),
          "La fecha límite tiene que ser futura",
        ),
    })
    .refine((r) => r.requiredXp > 0 || r.requiredQuests > 0, {
      message: "Pedí al menos XP o misiones completadas para desbloquearlo",
      path: ["requiredXp"],
    });

export type RewardFormValues = z.infer<ReturnType<typeof makeRewardFormSchema>>;

/** Texto con lo que hace falta para desbloquear un logro. */
export function requirementText(r: { requiredXp: number; requiredQuests: number; category?: string | null }) {
  const parts: string[] = [];
  if (r.requiredXp > 0) parts.push(`${r.requiredXp} XP`);
  if (r.requiredQuests > 0) {
    parts.push(`${r.requiredQuests} ${r.requiredQuests === 1 ? "misión" : "misiones"}${r.category ? ` de ${r.category}` : ""}`);
  }
  return parts.join(" + ");
}
