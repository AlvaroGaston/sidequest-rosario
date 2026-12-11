import { api } from "./api";
import { authClient } from "../lib/auth-client";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  createdAt: string;
}

export interface AdminSession {
  id: string;
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

type AuthResult = { data: unknown; error: { message?: string; status?: number } | null };

/** El cliente de Better Auth devuelve Date: el store de Redux solo guarda datos serializables (strings ISO). */
const serializable = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

/** Error del cliente de Better Auth con el mismo formato que usa fetchBaseQuery. */
function authError(res: AuthResult) {
  return { error: { status: res.error?.status ?? 500, data: { error: res.error?.message ?? "Error de autenticación" } } };
}

/** Convierte la respuesta { data, error } del cliente de Better Auth al formato de RTK Query. */
function wrap(res: AuthResult): { data: unknown } | ReturnType<typeof authError> {
  return res.error || res.data == null ? authError(res) : { data: serializable(res.data) };
}

/**
 * Administración de usuarios, roles y sesiones (plugin admin de Better Auth).
 * Se hace con queryFn para que también quede en el store global y se invalide con tags.
 */
export const adminApi = api
  .enhanceEndpoints({ addTagTypes: ["User", "Session"] })
  .injectEndpoints({
    endpoints: (build) => ({
      listUsers: build.query<AdminUser[], void>({
        queryFn: async () => {
          const res = await authClient.admin.listUsers({
            query: { limit: 200, sortBy: "createdAt", sortDirection: "desc" },
          });
          if (res.error || !res.data) return authError(res);
          return { data: serializable(res.data.users) as AdminUser[] };
        },
        providesTags: ["User"],
      }),
      setRole: build.mutation<unknown, { userId: string; role: "user" | "admin" }>({
        queryFn: async ({ userId, role }) => wrap(await authClient.admin.setRole({ userId, role })),
        invalidatesTags: ["User"],
      }),
      listUserSessions: build.query<AdminSession[], string>({
        queryFn: async (userId) => {
          const res = await authClient.admin.listUserSessions({ userId });
          if (res.error || !res.data) return authError(res);
          // Solo las sesiones que siguen vigentes.
          const now = Date.now();
          const sessions = (serializable(res.data.sessions) as AdminSession[]).filter((s) => new Date(s.expiresAt).getTime() > now);
          return { data: sessions };
        },
        providesTags: (_r, _e, userId) => [{ type: "Session", id: userId }],
      }),
      revokeSession: build.mutation<unknown, { userId: string; sessionToken: string }>({
        queryFn: async ({ sessionToken }) => wrap(await authClient.admin.revokeUserSession({ sessionToken })),
        invalidatesTags: (_r, _e, { userId }) => [{ type: "Session", id: userId }],
      }),
      revokeAllSessions: build.mutation<unknown, string>({
        queryFn: async (userId) => wrap(await authClient.admin.revokeUserSessions({ userId })),
        invalidatesTags: (_r, _e, userId) => [{ type: "Session", id: userId }],
      }),
    }),
  });

export const {
  useListUsersQuery,
  useSetRoleMutation,
  useListUserSessionsQuery,
  useRevokeSessionMutation,
  useRevokeAllSessionsMutation,
} = adminApi;
