import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
      required: true,
    },
    planSnapshot: {
      name: { type: String, required: true },
      durationMonths: { type: Number, required: true },
      price: { type: Number, required: true },
    },
    startDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ["PENDING_PAYMENT", "ACTIVE", "EXPIRED", "CANCELLED"],
      default: "PENDING_PAYMENT",
    },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    renewalOfMembershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
    },
  },
  { timestamps: true },
);

membershipSchema.index({ userId: 1, status: 1 });
membershipSchema.index({ status: 1, expiryDate: 1 });

export const Membership = mongoose.model("Membership", membershipSchema);
