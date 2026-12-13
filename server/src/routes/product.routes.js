import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { attachOptionalUser, requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { Product } from "../models/Product.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const productBodySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).toLowerCase(),
  SKU: z.string().trim().min(2).toUpperCase(),
  brand: z.string().trim().min(2),
  category: z.string().trim().min(2),
  price: z.coerce.number().min(0),
  discountPrice: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().int().min(0),
  description: z.string().trim().min(3),
  isActive: z.coerce.boolean().optional(),
});

router.get(
  "/",
  attachOptionalUser,
  asyncHandler(async (req, res) => {
    const filter = {};
    const allowInactive = req.query.includeInactive === "true" && req.user?.role === "ADMIN";
    if (!allowInactive) {
      filter.isActive = true;
    }
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { brand: { $regex: q, $options: "i" } },
        { SKU: { $regex: q, $options: "i" } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "Products fetched", products));
  }),
);

router.get(
  "/:slugOrId",
  asyncHandler(async (req, res) => {
    const { slugOrId } = req.params;
    const query = mongoose.isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() };
    const product = await Product.findOne(query);
    if (!product) throw new ApiError(404, "Product not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "Product fetched", product));
  }),
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  validateRequest({ body: productBodySchema }),
  asyncHandler(async (req, res) => {
    const images = req.file ? [await uploadBufferToCloudinary(req.file.buffer, "products")] : [];
    const product = await Product.create({ ...req.body, images });
    res.status(201).json(new ApiResponse(201, "Product created", product));
  }),
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  validateRequest({ body: productBodySchema.partial() }),
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.file) {
      update.images = [await uploadBufferToCloudinary(req.file.buffer, "products")];
    }
    const product = await Product.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!product) throw new ApiError(404, "Product not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "Product updated", product));
  }),
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, "Product not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "Product deleted", null));
  }),
);

export default router;
