import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    images: {
      type: [{ url: String, publicId: String }],
      default: [],
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    SKU: { type: String, required: true, unique: true, uppercase: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

productSchema.index({ isActive: 1, category: 1 });
productSchema.index({ name: "text", brand: "text", category: "text" });

export const Product = mongoose.model("Product", productSchema);
