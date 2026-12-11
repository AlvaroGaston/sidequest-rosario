import { Router } from "express";
import { isValidObjectId, type QueryFilter } from "mongoose";
import { RewardModel, type Reward } from "../models/reward.model.js";
import { CompletionModel } from "../models/completion.model.js";
import { authMiddleware, requireRole } from "../middlewares/auth.middleware.js";
import { escapeRegex, isAdminRequest, isHardDelete, paginated } from "../lib/http.js";
import { zodError } from "../schemas/quest.schema.js";
import { createRewardSchema, listRewardsQuerySchema, updateRewardSchema } from "../schemas/reward.schema.js";

export const rewardsRouter = Router();

const NOT_FOUND = { error: "Logro no encontrado" };
const INVALID_ID = { error: "Id inválido" };

type RewardDoc = InstanceType<typeof RewardModel>;

/** Los logros secretos no revelan su descripción al público (sí a un admin o a quien lo desbloqueó). */
function toPublic(reward: RewardDoc, reveal: boolean) {
  const json = reward.toJSON() as Record<string, unknown>;
  if (reward.isSecret && !reveal) {
    json.description = "Logro secreto: seguí jugando para descubrirlo.";
    json.icon = "❓";
  }
  return json;
}

// GET /api/rewards?page=&limit=&search=&rarity=  (público; ?deleted=true solo admin)
rewardsRouter.get("/", async (req, res) => {
  const parsed = listRewardsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json(zodError(parsed.error));
    return;
  }
  const { page, limit, search, rarity, deleted } = parsed.data;
  const admin = await isAdminRequest(req);

  const filter: QueryFilter<Reward> = { deletedAt: null };
  if (deleted === "true" && admin) filter.deletedAt = { $ne: null };
  if (rarity) filter.rarity = rarity;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { description: rx }];
  }

  const [items, total] = await Promise.all([
    RewardModel.find(filter)
      .sort({ requiredXp: 1, requiredQuests: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    RewardModel.countDocuments(filter),
  ]);
  res.json(paginated(items.map((r) => toPublic(r, admin)), total, page, limit));
});

// GET /api/rewards/me: todos los logros con el progreso del usuario logueado.
rewardsRouter.get("/me", authMiddleware, async (req, res) => {
  const [rewards, completions] = await Promise.all([
    RewardModel.find({ deletedAt: null }).sort({ requiredXp: 1, requiredQuests: 1 }),
    CompletionModel.find({ userId: req.user!.id }).populate<{ quest: { category: string } | null }>("quest", "category"),
  ]);

  const totalXp = completions.reduce((sum, c) => sum + c.xp, 0);
  const byCategory = new Map<string, number>();
  for (const c of completions) {
    const cat = c.quest?.category;
    if (cat) byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
  }

  const items = rewards.map((r) => {
    const questsDone = r.category ? (byCategory.get(r.category) ?? 0) : completions.length;
    const xpRatio = r.requiredXp > 0 ? totalXp / r.requiredXp : 1;
    const questRatio = r.requiredQuests > 0 ? questsDone / r.requiredQuests : 1;
    const unlocked = xpRatio >= 1 && questRatio >= 1;
    return {
      ...toPublic(r, unlocked),
      unlocked,
      progress: Math.min(1, xpRatio, questRatio),
      questsDone,
    };
  });

  res.json({ items, totalXp, completed: completions.length, unlocked: items.filter((i) => i.unlocked).length });
});

// GET /api/rewards/:id
rewardsRouter.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const admin = await isAdminRequest(req);
  const reward = await RewardModel.findById(req.params.id);
  if (!reward || (reward.deletedAt && !admin)) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.json(toPublic(reward, admin));
});

// POST /api/rewards (admin)
rewardsRouter.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  const parsed = createRewardSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(zodError(parsed.error));
    return;
  }
  const reward = await RewardModel.create(parsed.data);
  res.status(201).json(reward);
});

// PATCH /api/rewards/:id (admin)
rewardsRouter.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const parsed = updateRewardSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(zodError(parsed.error));
    return;
  }
  const reward = await RewardModel.findByIdAndUpdate(req.params.id, { $set: parsed.data }, { new: true, runValidators: true });
  if (!reward) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.json(reward);
});

// PATCH /api/rewards/:id/restore (admin): deshace una baja lógica.
rewardsRouter.patch("/:id/restore", authMiddleware, requireRole("admin"), async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const reward = await RewardModel.findOneAndUpdate(
    { _id: req.params.id, deletedAt: { $ne: null } },
    { $set: { deletedAt: null } },
    { new: true },
  );
  if (!reward) {
    res.status(404).json({ error: "No hay un logro dado de baja con ese id" });
    return;
  }
  res.json(reward);
});

// DELETE /api/rewards/:id (admin): baja lógica por defecto, ?hard=true para baja física.
rewardsRouter.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json(INVALID_ID);
    return;
  }
  const reward = isHardDelete(req)
    ? await RewardModel.findByIdAndDelete(req.params.id)
    : await RewardModel.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, { $set: { deletedAt: new Date() } });
  if (!reward) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.status(204).end();
});
