import { Router } from "express";
import { z } from "zod";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { attachOptionalUser, requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { PTApplication } from "../models/PTApplication.js";
import { PTPackage } from "../models/PTPackage.js";
import { Trainer } from "../models/Trainer.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/trainers",
  attachOptionalUser,
  asyncHandler(async (req, res) => {
    const allowInactive = req.query.includeInactive === "true" && req.user?.role === "ADMIN";
    const filter = allowInactive ? {} : { isActive: true };
    const trainers = await Trainer.find(filter).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "Trainers fetched", trainers));
  }),
);

router.post(
  "/trainers",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  validateRequest({
    body: z.object({
      name: z.string().trim().min(2),
      specialization: z.string().trim().min(2),
      experienceYears: z.coerce.number().int().min(0),
      bio: z.string().trim().min(3),
      isActive: z.coerce.boolean().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const image = req.file
      ? await uploadBufferToCloudinary(req.file.buffer, "trainers")
      : { url: "", publicId: "" };
    const trainer = await Trainer.create({ ...req.body, image });
    res.status(201).json(new ApiResponse(201, "Trainer created", trainer));
  }),
);

router.patch(
  "/trainers/:id",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.file) {
      update.image = await uploadBufferToCloudinary(req.file.buffer, "trainers");
    }
    const trainer = await Trainer.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!trainer) throw new ApiError(404, "Trainer not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "Trainer updated", trainer));
  }),
);

router.get(
  "/packages",
  attachOptionalUser,
  asyncHandler(async (req, res) => {
    const allowInactive = req.query.includeInactive === "true" && req.user?.role === "ADMIN";
    const filter = allowInactive ? {} : { isActive: true };
    const packages = await PTPackage.find(filter)
      .populate("trainerId", "name specialization")
      .sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "PT packages fetched", packages));
  }),
);

router.post(
  "/packages",
  requireAuth,
  requireRole("ADMIN"),
  validateRequest({
    body: z.object({
      name: z.string().trim().min(2),
      description: z.string().trim().min(3),
      duration: z.string().trim().min(2),
      price: z.coerce.number().min(0),
      trainerId: z.string().min(1),
      isActive: z.boolean().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const pkg = await PTPackage.create(req.body);
    res.status(201).json(new ApiResponse(201, "PT package created", pkg));
  }),
);

router.patch(
  "/packages/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const pkg = await PTPackage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!pkg) throw new ApiError(404, "PT package not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "PT package updated", pkg));
  }),
);

router.post(
  "/applications",
  requireAuth,
  validateRequest({
    body: z.object({
      packageId: z.string().min(1),
      preferredTime: z.string().trim().min(2),
      message: z.string().trim().optional().default(""),
    }),
  }),
  asyncHandler(async (req, res) => {
    const pkg = await PTPackage.findOne({ _id: req.body.packageId, isActive: true });
    if (!pkg) throw new ApiError(404, "PT package unavailable", [], "NOT_FOUND");

    const application = await PTApplication.create({
      userId: req.user._id,
      packageId: pkg._id,
      trainerId: pkg.trainerId,
      preferredTime: req.body.preferredTime,
      message: req.body.message,
      status: "PENDING",
    });

    res.status(201).json(new ApiResponse(201, "PT application submitted", application));
  }),
);

router.get(
  "/applications/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const apps = await PTApplication.find({ userId: req.user._id })
      .populate("packageId", "name duration price")
      .sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "My PT applications fetched", apps));
  }),
);

router.get(
  "/applications",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const apps = await PTApplication.find()
      .populate("userId", "name email")
      .populate("packageId", "name duration price")
      .sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "All PT applications fetched", apps));
  }),
);

router.patch(
  "/applications/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateRequest({
    body: z.object({
      status: z.enum(["PENDING", "APPROVED", "REJECTED", "ACTIVE", "COMPLETED", "CANCELLED"]),
      adminNotes: z.string().trim().optional().default(""),
    }),
  }),
  asyncHandler(async (req, res) => {
    const app = await PTApplication.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, adminNotes: req.body.adminNotes },
      { new: true },
    );
    if (!app) throw new ApiError(404, "PT application not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "PT application updated", app));
  }),
);

export default router;
