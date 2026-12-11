import type { Request } from "express";
import { z } from "zod";
import { getRequestSession } from "../middlewares/auth.middleware.js";

/** Escapa un texto para usarlo dentro de una RegExp (búsquedas por texto). */
export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** ¿La request viene de un admin? (para rutas públicas que muestran más datos a un admin). */
export async function isAdminRequest(req: Request) {
  const session = await getRequestSession(req);
  return session?.user.role === "admin";
}

/** Parámetros comunes de paginación: ?page=&limit= */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

/** Arma la respuesta paginada estándar de la API. */
export function paginated<T>(items: T[], total: number, page: number, limit: number) {
  return { items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/**
 * Baja física solo si se pide explícitamente con ?hard=true.
 * Por defecto DELETE hace baja lógica (marca deletedAt).
 */
export const isHardDelete = (req: Request) => req.query.hard === "true";
