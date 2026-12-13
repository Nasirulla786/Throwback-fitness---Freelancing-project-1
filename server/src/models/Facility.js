import mongoose from "mongoose";

const facilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    zone: { type: String, trim: true, default: "" },
    description: { type: String, required: true, trim: true },
    images: {
      type: [{ url: String, publicId: String }],
      default: [],
    },
    equipment: { type: [String], default: [] },
    services: { type: [String], default: [] },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Facility = mongoose.model("Facility", facilitySchema);
