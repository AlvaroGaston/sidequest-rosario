import type { z } from "zod";
import type { createRewardSchema } from "../schemas/reward.schema.js";

/** Logros de ejemplo para el seed. */
export const REWARDS: Array<z.input<typeof createRewardSchema>> = [
  {
    name: "Primer paso",
    description: "Completaste tu primera misión secundaria en Rosario.",
    icon: "👣",
    rarity: "comun",
    requiredXp: 0,
    requiredQuests: 1,
  },
  {
    name: "Paladar rosarino",
    description: "Completaste una misión de gastronomía. El lomito te reconoce.",
    icon: "🍔",
    rarity: "comun",
    requiredXp: 0,
    requiredQuests: 1,
    category: "gastronomia",
  },
  {
    name: "Explorador urbano",
    description: "Juntaste 300 XP y subiste al nivel Explorador.",
    icon: "🧭",
    rarity: "raro",
    requiredXp: 300,
    requiredQuests: 0,
  },
  {
    name: "Ave nocturna",
    description: "Completaste dos misiones nocturnas. La ciudad de noche es tuya.",
    icon: "🦉",
    rarity: "raro",
    requiredXp: 0,
    requiredQuests: 2,
    category: "nocturna",
  },
  {
    name: "Coleccionista",
    description: "Completaste cinco misiones distintas por toda la ciudad.",
    icon: "🎒",
    rarity: "epico",
    requiredXp: 0,
    requiredQuests: 5,
  },
  {
    name: "Leyenda rosarina",
    description: "Llegaste a 1000 XP. Tu nombre ya se escucha en la costanera.",
    icon: "👑",
    rarity: "legendario",
    requiredXp: 1000,
    requiredQuests: 0,
  },
  {
    name: "El que sabe, sabe",
    description: "Completaste tres misiones de cultura sin que nadie te lo pida.",
    icon: "🎭",
    rarity: "epico",
    requiredXp: 0,
    requiredQuests: 3,
    category: "cultura",
    isSecret: true,
  },
];
