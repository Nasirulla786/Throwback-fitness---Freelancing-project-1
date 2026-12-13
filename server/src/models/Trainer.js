import mongoose from "mongoose";

const trainerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    experienceYears: { type: Number, default: 0, min: 0 },
    specialization: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Trainer = mongoose.model("Trainer", trainerSchema);
