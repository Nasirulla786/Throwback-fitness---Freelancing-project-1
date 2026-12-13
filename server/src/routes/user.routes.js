import { Router } from "express";
import { z } from "zod";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { Membership } from "../models/Membership.js";
import { Order } from "../models/Order.js";
import { PTApplication } from "../models/PTApplication.js";
import { Payment } from "../models/Payment.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const [activeMembership, recentOrders, recentPayments, ptApplications] = await Promise.all([
      Membership.findOne({ userId, status: { $in: ["ACTIVE", "PENDING_PAYMENT"] } })
        .sort({ createdAt: -1 })
        .populate("planId", "name durationMonths"),
      Order.find({ userId }).sort({ createdAt: -1 }).limit(5),
      Payment.find({ userId }).sort({ createdAt: -1 }).limit(5),
      PTApplication.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("packageId", "name duration"),
    ]);

    res.status(200).json(
      new ApiResponse(200, "User dashboard fetched", {
        activeMembership,
        recentOrders,
        recentPayments,
        ptApplications,
      }),
    );
  }),
);

router.patch(
  "/profile",
  uploadSingleImage,
  validateRequest({
    body: z.object({
      name: z.string().trim().min(2).optional(),
      phone: z.string().trim().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    if (req.body.name) req.user.name = req.body.name;
    if (req.body.phone !== undefined) req.user.phone = req.body.phone;
    if (req.file) {
      req.user.profileImage = await uploadBufferToCloudinary(req.file.buffer, "avatars");
    }
    await req.user.save();
    res.status(200).json(new ApiResponse(200, "Profile updated", req.user));
  }),
);

router.post(
  "/addresses",
  validateRequest({
    body: z.object({
      label: z.string().trim().optional(),
      fullName: z.string().trim().min(2),
      phone: z.string().trim().min(6),
      line1: z.string().trim().min(3),
      line2: z.string().trim().optional(),
      city: z.string().trim().min(2),
      state: z.string().trim().min(2),
      postalCode: z.string().trim().min(4),
      isDefault: z.boolean().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    if (req.body.isDefault) {
      req.user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }
    req.user.addresses.push(req.body);
    await req.user.save();
    res.status(201).json(new ApiResponse(201, "Address added", req.user.addresses));
  }),
);

export default router;
