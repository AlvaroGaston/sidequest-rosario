import { CATEGORIES } from "../schemas/quest.schema.js";
import { PLACE_TYPES } from "../schemas/place.schema.js";
import { RARITIES } from "../schemas/reward.schema.js";

/**
 * Especificación Swagger 2.0 (OpenAPI 2) de la API.
 * Se sirve en /api/docs (interfaz) y /api/docs.json (JSON crudo).
 */

type Schema = Record<string, unknown>;
type Param = Record<string, unknown>;

const ref = (name: string): Schema => ({ $ref: `#/definitions/${name}` });
const json = (description: string, schema?: Schema) => (schema ? { description, schema } : { description });

const R = {
  400: json("Datos inválidos", ref("ValidationError")),
  401: json("No hay sesión iniciada", ref("Error")),
  403: json("El usuario no es admin", ref("Error")),
  404: json("No encontrado", ref("Error")),
};

const idParam: Param = { name: "id", in: "path", required: true, type: "string", description: "ObjectId de MongoDB" };
const pageParams: Param[] = [
  { name: "page", in: "query", type: "integer", minimum: 1, default: 1 },
  { name: "limit", in: "query", type: "integer", minimum: 1, maximum: 50, default: 9 },
];
const searchParam: Param = { name: "search", in: "query", type: "string", description: "Búsqueda por texto" };
const deletedParam: Param = {
  name: "deleted",
  in: "query",
  type: "boolean",
  description: "Solo admin: lista la papelera (registros con baja lógica)",
};
const hardParam: Param = {
  name: "hard",
  in: "query",
  type: "boolean",
  description: "true = baja física (borra el documento). Por defecto es baja lógica (deletedAt).",
};
const admin = [{ sessionCookie: [] }];

const paginated = (item: string): Schema => ({
  type: "object",
  properties: {
    items: { type: "array", items: ref(item) },
    total: { type: "integer" },
    page: { type: "integer" },
    limit: { type: "integer" },
    totalPages: { type: "integer" },
  },
});

/** Genera las 6 operaciones de un recurso con CRUD completo, baja lógica/física y restauración. */
function crud(opts: { tag: string; base: string; model: string; input: string; listParams: Param[]; singular: string }) {
  const { tag, base, model, input, listParams, singular } = opts;
  const body = (schemaName: string) => ({ name: "body", in: "body", required: true, schema: ref(schemaName) });
  return {
    [base]: {
      get: {
        tags: [tag],
        summary: `Listar ${tag.toLowerCase()} (paginado)`,
        parameters: [...pageParams, searchParam, ...listParams, deletedParam],
        responses: { 200: json("Página de resultados", paginated(model)), 400: R[400] },
      },
      post: {
        tags: [tag],
        summary: `Crear ${singular} (admin)`,
        security: admin,
        parameters: [body(input)],
        responses: { 201: json("Creado", ref(model)), 400: R[400], 401: R[401], 403: R[403] },
      },
    },
    [`${base}/{id}`]: {
      get: {
        tags: [tag],
        summary: `Ver ${singular}`,
        parameters: [idParam],
        responses: { 200: json("OK", ref(model)), 400: R[400], 404: R[404] },
      },
      patch: {
        tags: [tag],
        summary: `Editar ${singular} (admin, campos parciales)`,
        security: admin,
        parameters: [idParam, body(input)],
        responses: { 200: json("Actualizado", ref(model)), 400: R[400], 401: R[401], 403: R[403], 404: R[404] },
      },
      delete: {
        tags: [tag],
        summary: `Eliminar ${singular} (admin): baja lógica o física`,
        security: admin,
        parameters: [idParam, hardParam],
        responses: { 204: json("Eliminado"), 400: R[400], 401: R[401], 403: R[403], 404: R[404] },
      },
    },
    [`${base}/{id}/restore`]: {
      patch: {
        tags: [tag],
        summary: `Restaurar ${singular} desde la papelera (admin)`,
        security: admin,
        parameters: [idParam],
        responses: { 200: json("Restaurado", ref(model)), 401: R[401], 403: R[403], 404: R[404] },
      },
    },
  };
}

const timestamps = {
  id: { type: "string", readOnly: true },
  deletedAt: { type: "string", format: "date-time", "x-nullable": true, readOnly: true },
  createdAt: { type: "string", format: "date-time", readOnly: true },
  updatedAt: { type: "string", format: "date-time", readOnly: true },
};

const questInput: Schema = {
  type: "object",
  required: ["title", "description", "category", "neighborhood", "difficulty", "xp", "estimatedMinutes"],
  properties: {
    title: { type: "string", minLength: 3, maxLength: 80, example: "Ver el atardecer desde el Monumento" },
    description: { type: "string", minLength: 10, maxLength: 500 },
    category: { type: "string", enum: [...CATEGORIES] },
    neighborhood: { type: "string", example: "Centro" },
    difficulty: { type: "integer", minimum: 1, maximum: 5 },
    xp: { type: "integer", minimum: 10, maximum: 1000 },
    estimatedMinutes: { type: "integer", minimum: 5, maximum: 600 },
    deadline: { type: "string", format: "date-time", "x-nullable": true },
    isNight: { type: "boolean", default: false },
    isActive: { type: "boolean", default: true },
    imageUrl: { type: "string", format: "uri" },
  },
};

const placeInput: Schema = {
  type: "object",
  required: ["name", "description", "type", "neighborhood", "address", "rating", "priceLevel"],
  properties: {
    name: { type: "string", minLength: 2, maxLength: 80, example: "Bar El Cairo" },
    description: { type: "string", minLength: 10, maxLength: 400 },
    type: { type: "string", enum: [...PLACE_TYPES] },
    neighborhood: { type: "string", example: "Centro" },
    address: { type: "string", example: "Sarmiento 1" },
    rating: { type: "number", minimum: 1, maximum: 5, multipleOf: 0.5 },
    priceLevel: { type: "integer", minimum: 1, maximum: 4 },
    openLate: { type: "boolean", default: false },
    website: { type: "string", format: "uri" },
    imageUrl: { type: "string", format: "uri" },
  },
};

const rewardInput: Schema = {
  type: "object",
  required: ["name", "description", "icon", "rarity", "requiredXp", "requiredQuests"],
  properties: {
    name: { type: "string", minLength: 3, maxLength: 60, example: "Ave nocturna" },
    description: { type: "string", minLength: 10, maxLength: 300 },
    icon: { type: "string", example: "🦉" },
    rarity: { type: "string", enum: [...RARITIES] },
    requiredXp: { type: "integer", minimum: 0, maximum: 100000 },
    requiredQuests: { type: "integer", minimum: 0, maximum: 500 },
    category: { type: "string", enum: [...CATEGORIES], "x-nullable": true },
    isSecret: { type: "boolean", default: false },
    availableUntil: { type: "string", format: "date-time", "x-nullable": true },
  },
};

const withMeta = (input: Schema): Schema => ({
  ...input,
  properties: { ...(input.properties as Schema), ...timestamps },
});

export const swaggerSpec = {
  swagger: "2.0",
  info: {
    title: "SideQuest Rosario API",
    version: "1.0.0",
    description:
      "API REST de SideQuest Rosario. Para probar los endpoints de admin, iniciá sesión en la app (o con POST /auth/sign-in/email desde acá): " +
      "la cookie de sesión se envía sola porque la documentación se sirve desde el mismo dominio.",
  },
  basePath: "/api",
  schemes: ["https", "http"],
  consumes: ["application/json"],
  produces: ["application/json"],
  securityDefinitions: {
    sessionCookie: {
      type: "apiKey",
      in: "header",
      name: "Cookie",
      description: "Cookie de sesión de Better Auth (better-auth.session_token). El navegador la manda automáticamente.",
    },
  },
  tags: [
    { name: "Auth", description: "Registro, login y logout (Better Auth)" },
    { name: "Misiones", description: "CRUD de misiones (Quest)" },
    { name: "Lugares", description: "CRUD de lugares (Place)" },
    { name: "Logros", description: "CRUD de logros (Reward)" },
    { name: "Progreso", description: "Misiones completadas y ranking" },
    { name: "Sistema" },
  ],
  paths: {
    "/auth/sign-up/email": {
      post: {
        tags: ["Auth"],
        summary: "Registrarse con email y contraseña (rol user por defecto)",
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: {
              type: "object",
              required: ["name", "email", "password"],
              properties: {
                name: { type: "string" },
                email: { type: "string", format: "email" },
                password: { type: "string", minLength: 8 },
              },
            },
          },
        ],
        responses: { 200: json("Usuario creado y sesión iniciada"), 422: json("El email ya existe") },
      },
    },
    "/auth/sign-in/email": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión (deja la cookie de sesión)",
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: {
              type: "object",
              required: ["email", "password"],
              properties: {
                email: { type: "string", format: "email", example: "admin@sidequest.com" },
                password: { type: "string" },
              },
            },
          },
        ],
        responses: { 200: json("Sesión iniciada"), 401: json("Credenciales inválidas") },
      },
    },
    "/auth/sign-out": {
      post: {
        tags: ["Auth"],
        summary: "Cerrar sesión",
        parameters: [{ name: "body", in: "body", schema: { type: "object" } }],
        responses: { 200: json("Sesión cerrada") },
      },
    },
    "/auth/get-session": {
      get: { tags: ["Auth"], summary: "Sesión actual (usuario y rol)", responses: { 200: json("Sesión o null") } },
    },

    ...crud({
      tag: "Misiones",
      base: "/quests",
      model: "Quest",
      input: "QuestInput",
      singular: "misión",
      listParams: [
        { name: "category", in: "query", type: "string", enum: [...CATEGORIES] },
        { name: "neighborhood", in: "query", type: "string" },
        { name: "difficulty", in: "query", type: "integer", minimum: 1, maximum: 5 },
        { name: "all", in: "query", type: "boolean", description: "Solo admin: incluye misiones inactivas" },
      ],
    }),
    "/quests/neighborhoods": {
      get: {
        tags: ["Misiones"],
        summary: "Barrios con misiones activas",
        responses: { 200: json("Lista de barrios", { type: "array", items: { type: "string" } }) },
      },
    },
    "/quests/random": {
      get: { tags: ["Misiones"], summary: "Misión al azar", responses: { 200: json("OK", ref("Quest")), 404: R[404] } },
    },

    ...crud({
      tag: "Lugares",
      base: "/places",
      model: "Place",
      input: "PlaceInput",
      singular: "lugar",
      listParams: [
        { name: "type", in: "query", type: "string", enum: [...PLACE_TYPES] },
        { name: "neighborhood", in: "query", type: "string" },
        { name: "openLate", in: "query", type: "boolean" },
        { name: "minRating", in: "query", type: "number", minimum: 1, maximum: 5 },
      ],
    }),

    ...crud({
      tag: "Logros",
      base: "/rewards",
      model: "Reward",
      input: "RewardInput",
      singular: "logro",
      listParams: [{ name: "rarity", in: "query", type: "string", enum: [...RARITIES] }],
    }),
    "/rewards/me": {
      get: {
        tags: ["Logros"],
        summary: "Logros con el progreso del usuario logueado",
        security: admin,
        responses: { 200: json("Logros con unlocked/progress"), 401: R[401] },
      },
    },

    "/completions/me": {
      get: {
        tags: ["Progreso"],
        summary: "Mis misiones completadas y XP total",
        security: admin,
        responses: { 200: json("OK"), 401: R[401] },
      },
    },
    "/completions": {
      post: {
        tags: ["Progreso"],
        summary: "Marcar una misión como completada",
        security: admin,
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: { type: "object", required: ["questId"], properties: { questId: { type: "string" } } },
          },
        ],
        responses: { 201: json("Completada"), 400: R[400], 401: R[401], 404: R[404], 409: json("Ya estaba completada") },
      },
    },
    "/completions/{id}": {
      delete: {
        tags: ["Progreso"],
        summary: "Deshacer una misión completada (solo el dueño)",
        security: admin,
        parameters: [idParam],
        responses: { 204: json("Eliminada"), 401: R[401], 403: R[403], 404: R[404] },
      },
    },
    "/ranking": {
      get: { tags: ["Progreso"], summary: "Ranking de jugadores por XP", responses: { 200: json("OK") } },
    },

    "/health": { get: { tags: ["Sistema"], summary: "Estado del servidor", responses: { 200: json("OK") } } },
    "/providers": {
      get: { tags: ["Sistema"], summary: "Proveedores sociales habilitados", responses: { 200: json("OK") } },
    },
  },
  definitions: {
    Error: { type: "object", properties: { error: { type: "string" } } },
    ValidationError: {
      type: "object",
      properties: {
        error: { type: "string", example: "Datos inválidos" },
        details: {
          type: "object",
          description: "Errores por campo (y _form para errores generales)",
          additionalProperties: { type: "array", items: { type: "string" } },
          example: { title: ["Mínimo 3 caracteres"] },
        },
      },
    },
    QuestInput: questInput,
    Quest: withMeta(questInput),
    PlaceInput: placeInput,
    Place: withMeta(placeInput),
    RewardInput: rewardInput,
    Reward: withMeta(rewardInput),
  },
};
