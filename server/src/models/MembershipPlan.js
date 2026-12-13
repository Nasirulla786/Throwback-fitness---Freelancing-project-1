import mongoose from "mongoose";

const membershipPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    durationMonths: { type: Number, enum: [1, 3, 12], required: true },
    price: { type: Number, required: true, min: 0 },
    benefits: { type: [String], default: [] },
    description: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

membershipPlanSchema.index({ isActive: 1, durationMonths: 1 });

export const MembershipPlan = mongoose.model("MembershipPlan", membershipPlanSchema);
