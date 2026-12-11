import { z } from "zod";

// Mismas reglas que backend/src/schemas/place.schema.ts, adaptadas a los valores del formulario.
export const PLACE_TYPES = ["bar", "restaurante", "cafe", "parque", "museo", "boliche", "feria", "mirador"] as const;
export type PlaceType = (typeof PLACE_TYPES)[number];

export const PLACE_TYPE_INFO: Record<PlaceType, { label: string; emoji: string; color: string }> = {
  bar: { label: "Bar", emoji: "🍺", color: "#ffb13d" },
  restaurante: { label: "Restaurante", emoji: "🍽️", color: "#ff8a3d" },
  cafe: { label: "Café", emoji: "☕", color: "#c98b5a" },
  parque: { label: "Parque", emoji: "🌳", color: "#3ddc84" },
  museo: { label: "Museo", emoji: "🖼️", color: "#7c8cff" },
  boliche: { label: "Boliche", emoji: "🪩", color: "#b06bff" },
  feria: { label: "Feria", emoji: "🛍️", color: "#ff5fa2" },
  mirador: { label: "Mirador", emoji: "🔭", color: "#2ec4b6" },
};

const url = z.union([z.string().trim().url("URL inválida"), z.literal("")]);

export const placeFormSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(80, "Máximo 80 caracteres"),
  description: z.string().trim().min(10, "Mínimo 10 caracteres").max(400, "Máximo 400 caracteres"),
  type: z.enum(PLACE_TYPES, { error: "Elegí un tipo" }),
  neighborhood: z.string().trim().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres"),
  address: z.string().trim().min(5, "Mínimo 5 caracteres").max(120, "Máximo 120 caracteres"),
  rating: z
    .number({ error: "La puntuación tiene que ser un número" })
    .min(1, "Mínimo 1")
    .max(5, "Máximo 5")
    .multipleOf(0.5, "Usá pasos de 0,5"),
  priceLevel: z
    .number({ error: "El nivel de precio tiene que ser un número" })
    .int("Tiene que ser un número entero")
    .min(1, "Mínimo 1")
    .max(4, "Máximo 4"),
  openLate: z.boolean(),
  website: url,
  imageUrl: url,
});

export type PlaceFormValues = z.infer<typeof placeFormSchema>;

export const priceLabel = (level: number) => "$".repeat(level);
