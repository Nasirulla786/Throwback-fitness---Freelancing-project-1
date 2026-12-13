import mongoose from "mongoose";

const passwordOtpSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["PASSWORD_RESET", "EMAIL_CHANGE"],
      default: "PASSWORD_RESET",
    },
    otpHash: { type: String, required: true },
    resetTokenHash: { type: String },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, default: Date.now },
    verifiedAt: { type: Date },
    usedAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

passwordOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordOtp = mongoose.model("PasswordOtp", passwordOtpSchema);
