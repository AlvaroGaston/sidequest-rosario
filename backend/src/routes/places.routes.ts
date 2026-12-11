import { Router } from "express";
import { isValidObjectId, type QueryFilter } from "mongoose";
import { PlaceModel, type Place } from "../models/place.model.js";
import { authMiddleware, requireRole } from "../middlewares/auth.middleware.js";
import { escapeRegex, isAdminRequest, isHardDelete, paginated } from "../lib/http.js";
import { zodError } from "../schemas/quest.schema.js";
import { createPlaceSchema, listPlacesQuerySchema, updatePlaceSchema } from "../schemas/place.schema.js";

export const placesRouter = Router();

const NOT_FOUND = { error: "Lugar no encontrado" };
const INVALID_ID = { error: "Id inválido" };

// GET /api/places?page=&limit=&search=&type=&neighborhood=&openLate=&minRating=
// Público. Un admin puede ver la papelera con ?deleted=true.
placesRouter.get("/", async (req, res) => {
  const parsed = listPlacesQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json(zodError(parsed.error));
    return;
  }
  const { page, limit, search, type, neighborhood, openLate, minRating, deleted } = parsed.data;

  const filter: QueryFilter<Place> = { deletedAt: null };
  if (deleted === "true" && (await isAdminRequest(req))) filter.deletedAt = { $ne: null };
  if (type) filter.type = type;
  if (openLate) filter.openLate = openLate === "true";
  if (minRating) filter.rating = { $gte: minRating };
  if (neighborhood) filter.neighborhood = new RegExp(`^${escapeRegex(neighborhood)}$`, "i");
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { description: rx }, { address: rx }, { neighborhood: rx }];
  }

  const [items, total] = await Promise.all([
    PlaceModel.find(filter)
      .sort({ rating: -1, name: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    PlaceModel.countDocuments(filter),
  ]);
  res.json(paginated(items, total, page, limit));
});

// GET /api/places/:id (uno dado de baja solo lo ve un admin)
placesRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const place = await PlaceModel.findById(req.params.id);
  if (!place || (place.deletedAt && !(await isAdminRequest(req)))) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.json(place);
});

// POST /api/places (admin)
placesRouter.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  const parsed = createPlaceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(zodError(parsed.error));
    return;
  }
  const place = await PlaceModel.create(parsed.data);
  res.status(201).json(place);
});

// PATCH /api/places/:id (admin)
placesRouter.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const parsed = updatePlaceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(zodError(parsed.error));
    return;
  }
  // Los campos opcionales que llegan vacíos ("") se borran del documento.
  const set: Record<string, unknown> = { ...parsed.data };
  const unset: Record<string, 1> = {};
  for (const key of ["website", "imageUrl"] as const) {
    if (key in (req.body ?? {}) && parsed.data[key] === undefined) {
      delete set[key];
      unset[key] = 1;
    }
  }
  const place = await PlaceModel.findByIdAndUpdate(
    req.params.id,
    { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    { new: true, runValidators: true },
  );
  if (!place) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.json(place);
});

// PATCH /api/places/:id/restore (admin): deshace una baja lógica.
placesRouter.patch("/:id/restore", authMiddleware, requireRole("admin"), async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const place = await PlaceModel.findOneAndUpdate(
    { _id: req.params.id, deletedAt: { $ne: null } },
    { $set: { deletedAt: null } },
    { new: true },
  );
  if (!place) {
    res.status(404).json({ error: "No hay un lugar dado de baja con ese id" });
    return;
  }
  res.json(place);
});

// DELETE /api/places/:id (admin): baja lógica por defecto, ?hard=true para baja física.
placesRouter.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const place = isHardDelete(req)
    ? await PlaceModel.findByIdAndDelete(req.params.id)
    : await PlaceModel.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, { $set: { deletedAt: new Date() } });
  if (!place) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.status(204).end();
});
