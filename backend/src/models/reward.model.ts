import { Schema, model, type InferSchemaType } from "mongoose";
import { RARITIES } from "../schemas/reward.schema.js";
import { CATEGORIES } from "../schemas/quest.schema.js";

const rewardSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 60 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 300 },
    icon: { type: String, required: true, trim: true, maxlength: 8 },
    rarity: { type: String, required: true, enum: RARITIES },
    requiredXp: { type: Number, required: true, min: 0, max: 100000 },
    requiredQuests: { type: Number, required: true, min: 0, max: 500 },
    category: { type: String, enum: [...CATEGORIES, null], default: null },
    isSecret: { type: Boolean, default: false },
    availableUntil: { type: Date, default: null },
    // Baja lógica: con fecha, el logro está en la papelera y no se muestra al público.
    deletedAt: { type: Date, default: null, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        return ret;
      },
    },
  },
);

export type Reward = InferSchemaType<typeof rewardSchema>;
export const RewardModel = model("Reward", rewardSchema);
