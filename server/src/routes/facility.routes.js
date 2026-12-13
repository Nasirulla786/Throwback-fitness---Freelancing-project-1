import { Router } from "express";
import { z } from "zod";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { attachOptionalUser, requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { Facility } from "../models/Facility.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/",
  attachOptionalUser,
  asyncHandler(async (req, res) => {
    const allowInactive = req.query.includeInactive === "true" && req.user?.role === "ADMIN";
    const filter = allowInactive ? {} : { isActive: true };
    const facilities = await Facility.find(filter).sort({ displayOrder: 1, createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "Facilities fetched", facilities));
  }),
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  validateRequest({
    body: z.object({
      name: z.string().trim().min(2),
      zone: z.string().trim().optional().default(""),
      description: z.string().trim().min(3),
      equipment: z.union([z.array(z.string()), z.string()]).optional(),
      services: z.union([z.array(z.string()), z.string()]).optional(),
      isActive: z.coerce.boolean().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const images = req.file ? [await uploadBufferToCloudinary(req.file.buffer, "facilities")] : [];
    const equipment = Array.isArray(req.body.equipment)
      ? req.body.equipment
      : String(req.body.equipment || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
    const services = Array.isArray(req.body.services)
      ? req.body.services
      : String(req.body.services || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const facility = await Facility.create({
      name: req.body.name,
      zone: req.body.zone,
      description: req.body.description,
      equipment,
      services,
      images,
      isActive: req.body.isActive ?? true,
    });
    res.status(201).json(new ApiResponse(201, "Facility created", facility));
  }),
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.file) {
      update.images = [await uploadBufferToCloudinary(req.file.buffer, "facilities")];
    }
    const facility = await Facility.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!facility) throw new ApiError(404, "Facility not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "Facility updated", facility));
  }),
);

export default router;
