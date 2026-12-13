import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "SINGLETON", unique: true },
    businessInfo: {
      gymName: { type: String, default: "Throwback Fitness" },
      tagline: { type: String, default: "Train Hard. Transform Strong." },
      address: { type: String, default: "" },
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      operatingHours: { type: String, default: "" },
      googleMapsUrl: { type: String, default: "" },
    },
    shippingConfig: {
      flatShippingFee: { type: Number, default: 0, min: 0 },
      freeShippingThreshold: { type: Number, default: 0, min: 0 },
      pickupAvailable: { type: Boolean, default: true },
    },
    policies: {
      cancellationPolicy: { type: String, default: "" },
    },
    paymentConfig: {
      activeQrImage: {
        url: { type: String, default: "" },
        publicId: { type: String, default: "" },
      },
      upiId: { type: String, default: "" },
      paymentInstructions: { type: String, default: "" },
      isPaymentEnabled: { type: Boolean, default: false },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
