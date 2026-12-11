# ★ SideQuest Rosario

Tablero de **misiones secundarias de la vida real** en Rosario, con estilo de videojuego.
Probar el mejor lomito de Pichincha, ver el atardecer en La Florida, subir al mirador del Monumento,
cruzar a la isla en lancha... Cada misión da XP, los jugadores suben de nivel
(**Novato → Explorador → Leyenda rosarina**) y desbloquean **logros**. Un **mapa de lugares** reúne los bares,
parques, museos y miradores donde se viven las misiones.

- El **admin** ("Game Master") administra misiones, lugares, logros, roles y sesiones desde `/admin`.
- El **usuario común** explora, marca las misiones que completó, suma XP y desbloquea logros.

Trabajo Final — Metodologías y Desarrollos Web (UAI, 2026).

## 👥 Integrantes y modelos

| Integrante | GitHub | Modelos (CRUD completo backend + frontend) |
| --- | --- | --- |
| Alvaro Gaston | [@AlvaroGaston](https://github.com/AlvaroGaston) | `Quest` (misiones), `Place` (lugares), `Reward` (logros) |

Trabajo individual: los tres modelos, sus pantallas y los opcionales están hechos con Pull Requests desde esta cuenta.

## 🔗 Deploy

| Servicio | URL |
| --- | --- |
| Frontend (Static Site) | https://sidequest-rosario-web.onrender.com |
| Backend (Web Service) | https://sidequest-rosario.onrender.com |
| Documentación Swagger | https://sidequest-rosario-web.onrender.com/api/docs |

> El plan free de Render duerme el backend después de unos minutos sin uso: la primera carga puede tardar ~1 minuto.

## 👤 Usuarios de prueba

Se crean con `npm run seed` (en `backend/`).

| Rol | Email | Contraseña |
| --- | --- | --- |
| admin | admin@sidequest.com | `Admin1234!` |
| user | user@sidequest.com | `User1234!` |

Todo usuario nuevo que se registra queda con rol **user**.

## 🧱 Stack y arquitectura

- **Backend:** Node + Express 5 + TypeScript, MongoDB Atlas (Mongoose), Zod, Better Auth (email/contraseña, GitHub, Google, plugin `admin`), Swagger 2.0 (`swagger-ui-express`).
- **Frontend:** React + Vite + TypeScript, React Router, **Redux Toolkit + RTK Query** (estado global), React Hook Form + Zod.
- **Deploy:** Render (Web Service + Static Site con rewrites) y MongoDB Atlas.

```
Navegador ──► Static Site (React)  ──/api/*──►  Web Service (Express)  ──►  MongoDB Atlas
              rewrites de Render                 Better Auth en /api/auth
```

El navegador solo habla con el Static Site y Render reenvía `/api/*` al backend: la cookie de sesión es del mismo dominio y no hay CORS.

```
sidequest-rosario/
├── backend/src/
│   ├── config/env.ts                 # variables de entorno
│   ├── lib/auth.ts                   # Better Auth (mongodbAdapter + admin plugin)
│   ├── lib/http.ts                   # paginación, baja lógica/física, helpers
│   ├── middlewares/auth.middleware.ts  # authMiddleware (401) + requireRole (403)
│   ├── models/                       # Quest, Place, Reward, Completion (Mongoose)
│   ├── schemas/                      # validaciones Zod de cada modelo
│   ├── routes/                       # quests, places, rewards, completions, ranking
│   ├── docs/swagger.ts               # especificación Swagger 2.0
│   ├── seed.ts + seed/               # datos de ejemplo de todos los modelos
│   └── app.ts / index.ts
├── backend/.env.example
├── frontend/src/
│   ├── store/                        # Redux: store, uiSlice (toasts) y APIs de RTK Query por modelo
│   ├── lib/                          # authClient, schemas Zod, tipos, errores
│   ├── components/                   # Layout, AdminLayout, ProtectedRoute, ConfirmModal, Pagination...
│   └── pages/                        # públicas + admin/*
└── render.yaml
```

### Estado global (Redux Toolkit)

- `store/api.ts` crea la API de **RTK Query**; cada modelo inyecta sus endpoints (`questsApi`, `placesApi`, `rewardsApi`, `adminApi`).
- Las mutaciones invalidan *tags* (`Quest`, `Place`, `Reward`, `Completion`, `User`, `Session`), así que cualquier alta, edición o baja hecha en el panel admin se refleja sola en la vista pública.
- `store/uiSlice.ts` maneja las notificaciones (toasts) de toda la app.
- Al iniciar o cerrar sesión se limpia la caché (`api.util.resetApiState()`).

## 🗃️ Modelos

Los tres modelos tienen **baja lógica** (`deletedAt`) y **baja física**:

- `DELETE /:id` → baja lógica: el registro va a la papelera y deja de verse en el sitio público.
- `DELETE /:id?hard=true` → baja física: se borra de la base.
- `PATCH /:id/restore` → restaura un registro de la papelera.
- `GET /?deleted=true` (solo admin) → lista la papelera.

En el panel admin, **toda eliminación pide confirmación en un modal** con las dos opciones.

### `Quest` (misión) — `/api/quests`

| Campo | Tipo | Reglas |
| --- | --- | --- |
| `title` | string | 3–80 caracteres |
| `description` | string | 10–500 caracteres |
| `category` | enum | `gastronomia`, `aventura`, `cultura`, `naturaleza`, `social`, `nocturna` |
| `neighborhood` | string | 2–50 caracteres |
| `difficulty` | number | entero 1–5 |
| `xp` | number | entero 10–1000 |
| `estimatedMinutes` | number | entero 5–600 |
| `deadline` | date | opcional, futura al crear |
| `isNight` / `isActive` | boolean | default `false` / `true` |
| `imageUrl` | string (URL) | opcional |

### `Place` (lugar) — `/api/places`

| Campo | Tipo | Reglas |
| --- | --- | --- |
| `name` | string | 2–80 caracteres |
| `description` | string | 10–400 caracteres |
| `type` | enum | `bar`, `restaurante`, `cafe`, `parque`, `museo`, `boliche`, `feria`, `mirador` |
| `neighborhood` | string | 2–50 caracteres |
| `address` | string | 5–120 caracteres |
| `rating` | number | 1–5, de a 0,5 |
| `priceLevel` | number | entero 1–4 |
| `openLate` | boolean | default `false` |
| `website` / `imageUrl` | string (URL) | opcionales |

### `Reward` (logro) — `/api/rewards`

| Campo | Tipo | Reglas |
| --- | --- | --- |
| `name` | string | 3–60 caracteres |
| `description` | string | 10–300 caracteres |
| `icon` | string | un emoji |
| `rarity` | enum | `comun`, `raro`, `epico`, `legendario` |
| `requiredXp` | number | entero 0–100000 |
| `requiredQuests` | number | entero 0–500 (al menos uno de los dos requisitos > 0) |
| `category` | enum | opcional: solo cuentan misiones de esa categoría |
| `isSecret` | boolean | oculta nombre y descripción hasta desbloquearlo |
| `availableUntil` | date | opcional, futura al crear |

`GET /api/rewards/me` calcula para el usuario logueado qué logros desbloqueó y su progreso.

Todos los modelos tienen además `createdAt` / `updatedAt` automáticos. Los errores de validación devuelven **400**:

```json
{ "error": "Datos inválidos", "details": { "name": ["Mínimo 2 caracteres"] } }
```

## 📡 Endpoints

La documentación completa e interactiva está en **`/api/docs`** (Swagger 2.0; JSON en `/api/docs.json`).

| Método | Ruta | Rol | Respuestas |
| --- | --- | --- | --- |
| GET | `/api/{quests,places,rewards}?page=&limit=&search=...` | Público | 200, 400 |
| GET | `/api/{quests,places,rewards}/:id` | Público | 200, 400, 404 |
| POST | `/api/{quests,places,rewards}` | admin | 201, 400, 401, 403 |
| PATCH | `/api/{quests,places,rewards}/:id` | admin | 200, 400, 401, 403, 404 |
| PATCH | `/api/{quests,places,rewards}/:id/restore` | admin | 200, 401, 403, 404 |
| DELETE | `/api/{quests,places,rewards}/:id[?hard=true]` | admin | 204, 401, 403, 404 |
| GET | `/api/quests/random` · `/api/quests/neighborhoods` | Público | 200, 404 |
| GET | `/api/rewards/me` | user/admin | 200, 401 |
| GET | `/api/completions/me` | user/admin | 200, 401 |
| POST | `/api/completions` (`{ questId }`) | user/admin | 201, 400, 401, 404, 409 |
| DELETE | `/api/completions/:id` | dueño | 204, 401, 403, 404 |
| GET | `/api/ranking` | Público | 200 |
| ALL | `/api/auth/*` | — | Better Auth: registro, login, logout, sesión, admin |

Filtros: misiones por `category`, `neighborhood`, `difficulty`; lugares por `type`, `neighborhood`, `openLate`, `minRating`; logros por `rarity`.

## 🖥️ Rutas del frontend

| Ruta | Acceso |
| --- | --- |
| `/`, `/quests`, `/quests/:id`, `/lugares`, `/lugares/:id`, `/logros` | Pública |
| `/login`, `/register` | Pública (errores visibles en el formulario) |
| `/perfil` | Requiere sesión (sin sesión redirige a `/login`) |
| `/admin`, `/admin/lugares`, `/admin/logros`, `/admin/usuarios` (+ formularios) | Solo admin (un user ve "Sin permisos") |

Al cerrar sesión se redirige al inicio. Todos los formularios validan del lado del cliente con Zod antes de enviar.

## ✅ Opcionales

- **Login con Google en producción**, además de GitHub. La app de Google está en *modo prueba*: solo entran las cuentas agregadas como usuarios de prueba (si no, usar email/contraseña o GitHub).
- **Paginación** en el backend (`?page=&limit=`, máx. 50) y en el frontend, en los tres modelos.
- **Panel de sesiones y permisos** (`/admin/usuarios`): lista de usuarios, cambio de rol, ver las sesiones activas de cada usuario y revocarlas (una o todas), con el plugin `admin` de Better Auth.
- **Swagger 2.0** en `/api/docs`.

## 💻 Correr en local

Requisitos: Node 20+ y una base MongoDB (Atlas o local).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # completar los valores (ver abajo)
npm run seed              # usuarios de prueba, 12 misiones, 10 lugares, 7 logros
npm run dev               # http://localhost:3000  (Swagger en /api/docs)

# 2. Frontend (otra terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Vite reenvía `/api/*` al backend, así que el código es igual en local y en Render.

> ⚠️ El seed **borra** las misiones, lugares, logros y misiones completadas antes de cargar los datos de ejemplo.

### Variables de entorno (`backend/.env`)

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto de Express (3000) |
| `MONGODB_URI` | URI de MongoDB (`mongodb+srv://...` o `mongodb://localhost:27017/sidequest`) |
| `BETTER_AUTH_SECRET` | Secreto largo y aleatorio: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | URL del **frontend** (`http://localhost:5173` en local) |
| `FRONTEND_URL` | URL del frontend (va en `trustedOrigins`) |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | OAuth App de GitHub (opcional en local) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google (opcional) |

Sin credenciales de GitHub/Google la app funciona igual con email y contraseña.

- **GitHub** (Settings → Developer settings → OAuth Apps), callback `<frontend>/api/auth/callback/github`.
- **Google** (Cloud Console → Credenciales → ID de cliente OAuth "Aplicación web"), redirección `<frontend>/api/auth/callback/google`.

## 🚀 Deploy en Render

| Servicio | Tipo | Root dir | Build command | Start / Publish |
| --- | --- | --- | --- | --- |
| sidequest-rosario | Web Service | `backend` | `npm install && npm run build` | `npm start` |
| sidequest-rosario-web | Static Site | `frontend` | `npm install && npm run build` | Publish dir: `dist` |

**Rewrites del Static Site** (en este orden): `/api/*` → `https://sidequest-rosario.onrender.com/api/*` y `/*` → `/index.html`.

Variables del Web Service: las de `.env.example`, con `BETTER_AUTH_URL` y `FRONTEND_URL` = URL del Static Site.
En Atlas → Network Access, permitir `0.0.0.0/0`. Después del deploy, correr `npm run seed` una vez apuntando a Atlas.

## 🔀 Flujo de trabajo

- `main` solo recibe cambios por **Pull Request** con descripción (qué se hizo y cómo probarlo).
- Ramas por funcionalidad (`feat/...`, `docs/...`) y commits chicos con prefijos `feat`, `fix`, `refactor`, `docs`, `chore`.

## 🔒 Seguridad

- `.env` está en `.gitignore` desde el primer commit; solo se versiona `.env.example`.
- `git log --all -- "*.env"` no devuelve nada: nunca se subió un `.env`.
- Las rutas de escritura usan `authMiddleware` (401) + `requireRole("admin")` (403).
