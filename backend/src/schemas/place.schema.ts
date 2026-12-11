import { z } from "zod";
import { paginationSchema } from "../lib/http.js";

export const PLACE_TYPES = ["bar", "restaurante", "cafe", "parque", "museo", "boliche", "feria", "mirador"] as const;
export type PlaceType = (typeof PLACE_TYPES)[number];

const optionalUrl = z
  .union([z.string().trim().url("URL inválida"), z.literal("")])
  .optional()
  .transform((v) => (v === "" ? undefined : v));

// Sin defaults en la base: así `.partial()` en PATCH no pisa valores que no se mandan.
export const placeBaseSchema = z.object({
  name: z.string({ error: "El nombre es obligatorio" }).trim().min(2, "Mínimo 2 caracteres").max(80, "Máximo 80 caracteres"),
  description: z
    .string({ error: "La descripción es obligatoria" })
    .trim()
    .min(10, "Mínimo 10 caracteres")
    .max(400, "Máximo 400 caracteres"),
  type: z.enum(PLACE_TYPES, { error: `Tipo inválido (${PLACE_TYPES.join(", ")})` }),
  neighborhood: z.string({ error: "El barrio es obligatorio" }).trim().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres"),
  address: z.string({ error: "La dirección es obligatoria" }).trim().min(5, "Mínimo 5 caracteres").max(120, "Máximo 120 caracteres"),
  rating: z
    .number({ error: "La puntuación tiene que ser un número" })
    .min(1, "Mínimo 1")
    .max(5, "Máximo 5")
    .multipleOf(0.5, "Usá pasos de 0,5 (por ejemplo 4 o 4,5)"),
  priceLevel: z
    .number({ error: "El nivel de precio tiene que ser un número" })
    .int("Tiene que ser un número entero")
    .min(1, "Mínimo 1")
    .max(4, "Máximo 4"),
  openLate: z.boolean({ error: "openLate tiene que ser true o false" }),
  website: optionalUrl,
  imageUrl: optionalUrl,
});

export const createPlaceSchema = placeBaseSchema.extend({
  openLate: placeBaseSchema.shape.openLate.default(false),
});

export const updatePlaceSchema = placeBaseSchema.partial();

export type CreatePlaceInput = z.infer<typeof createPlaceSchema>;

export const listPlacesQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(80).optional(),
  type: z.enum(PLACE_TYPES).optional(),
  neighborhood: z.string().trim().max(50).optional(),
  openLate: z.enum(["true", "false"]).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  deleted: z.enum(["true", "false"]).optional(),
});
