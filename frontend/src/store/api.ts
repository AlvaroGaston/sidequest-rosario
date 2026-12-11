import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/**
 * API base de RTK Query. Cada recurso agrega sus endpoints con `api.injectEndpoints`
 * (ver questsApi.ts, placesApi.ts, rewardsApi.ts).
 *
 * - baseUrl relativa "/api": pasa por el proxy de Vite (local) o el rewrite de Render (producción).
 * - credentials "include": envía la cookie de sesión de Better Auth.
 * - Los tags invalidan la caché: después de crear/editar/eliminar, la vista pública se refresca sola.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api", credentials: "include" }),
  tagTypes: ["Quest", "Completion", "Ranking", "Place", "Reward", "Meta"],
  endpoints: (build) => ({
    providers: build.query<string[], void>({
      query: () => "/providers",
    }),
  }),
});

export const { useProvidersQuery } = api;

/** Query string a partir de un objeto, omitiendo valores vacíos. */
export function toQueryString(params: object) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== false) {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
