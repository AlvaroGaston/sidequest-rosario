import { z } from "zod";
import { paginationSchema } from "../lib/http.js";
import { CATEGORIES } from "./quest.schema.js";

export const RARITIES = ["comun", "raro", "epico", "legendario"] as const;
export type Rarity = (typeof RARITIES)[number];

const int = (label: string, min: number, max: number) =>
  z
    .number({ error: `${label} tiene que ser un número` })
    .int(`${label} tiene que ser un número entero`)
    .min(min, `Mínimo ${min}`)
    .max(max, `Máximo ${max}`);

// Logros que se desbloquean al juntar XP y completar misiones.
export const rewardBaseSchema = z.object({
  name: z.string({ error: "El nombre es obligatorio" }).trim().min(3, "Mínimo 3 caracteres").max(60, "Máximo 60 caracteres"),
  description: z
    .string({ error: "La descripción es obligatoria" })
    .trim()
    .min(10, "Mínimo 10 caracteres")
    .max(300, "Máximo 300 caracteres"),
  icon: z.string({ error: "El ícono es obligatorio" }).trim().min(1, "Elegí un emoji").max(8, "Usá un solo emoji"),
  rarity: z.enum(RARITIES, { error: `Rareza inválida (${RARITIES.join(", ")})` }),
  requiredXp: int("La XP requerida", 0, 100000),
  requiredQuests: int("La cantidad de misiones", 0, 500),
  // Si se indica, solo cuentan las misiones completadas de esa categoría.
  category: z.enum(CATEGORIES, { error: "Categoría inválida" }).nullable().optional(),
  isSecret: z.boolean({ error: "isSecret tiene que ser true o false" }),
  availableUntil: z.coerce.date({ error: "Fecha inválida" }).nullable().optional(),
});

const requireSomething = (r: { requiredXp?: number; requiredQuests?: number }) =>
  (r.requiredXp ?? 0) > 0 || (r.requiredQuests ?? 0) > 0;

export const createRewardSchema = rewardBaseSchema
  .extend({ isSecret: rewardBaseSchema.shape.isSecret.default(false) })
  .refine(requireSomething, {
    message: "Pedí al menos XP o misiones completadas para desbloquearlo",
    path: ["requiredXp"],
  })
  .refine((r) => !r.availableUntil || r.availableUntil.getTime() > Date.now(), {
    message: "La fecha límite tiene que ser futura",
    path: ["availableUntil"],
  });

export const updateRewardSchema = rewardBaseSchema.partial();

export type CreateRewardInput = z.infer<typeof createRewardSchema>;

export const listRewardsQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(60).optional(),
  rarity: z.enum(RARITIES).optional(),
  deleted: z.enum(["true", "false"]).optional(),
});
