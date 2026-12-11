import { Schema, model, type InferSchemaType } from "mongoose";
import { PLACE_TYPES } from "../schemas/place.schema.js";

// Lugares de Rosario donde se viven las misiones: bares, parques, museos, miradores...
const placeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 400 },
    type: { type: String, required: true, enum: PLACE_TYPES },
    neighborhood: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    address: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    priceLevel: { type: Number, required: true, min: 1, max: 4 },
    openLate: { type: Boolean, default: false },
    website: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    // Baja lógica: con fecha, el lugar está en la papelera y no se muestra al público.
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

placeSchema.index({ type: 1, neighborhood: 1, rating: -1 });

export type Place = InferSchemaType<typeof placeSchema>;
export const PlaceModel = model("Place", placeSchema);
