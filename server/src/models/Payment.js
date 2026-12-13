import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    purchaseType: {
      type: String,
      enum: ["MEMBERSHIP", "ORDER", "PT"],
      required: true,
    },
    purchaseId: { type: mongoose.Schema.Types.ObjectId, required: true },
    provider: {
      type: String,
      enum: ["MANUAL_UPI", "RAZORPAY"],
      default: "MANUAL_UPI",
    },
    amount: { type: Number, required: true, min: 0 },
    utrNumber: { type: String, trim: true, uppercase: true },
    screenshot: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: [
        "PENDING",
        "SUBMITTED",
        "UNDER_REVIEW",
        "VERIFIED",
        "REJECTED",
        "REFUNDED",
      ],
      default: "PENDING",
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: String, required: true },
        reason: { type: String },
        changedAt: { type: Date, default: Date.now },
      },
    ],
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verifiedAt: { type: Date },
    rejectionReason: { type: String },
  },
  { timestamps: true },
);

paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ purchaseType: 1, purchaseId: 1 });
paymentSchema.index({ utrNumber: 1 }, { sparse: true });

export const Payment = mongoose.model("Payment", paymentSchema);
