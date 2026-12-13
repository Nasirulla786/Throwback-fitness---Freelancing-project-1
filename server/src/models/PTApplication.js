import mongoose from "mongoose";

const ptApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PTPackage",
      required: true,
    },
    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: "Trainer" },
    preferredTime: { type: String, required: true, trim: true },
    message: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "ACTIVE", "COMPLETED", "CANCELLED"],
      default: "PENDING",
    },
    adminNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

ptApplicationSchema.index({ userId: 1, createdAt: -1 });
ptApplicationSchema.index({ status: 1 });

export const PTApplication = mongoose.model("PTApplication", ptApplicationSchema);
