import { Router } from "express";
import { z } from "zod";
import { attachOptionalUser, requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { AuditLog } from "../models/AuditLog.js";
import { Membership } from "../models/Membership.js";
import { MembershipPlan } from "../models/MembershipPlan.js";
import { Payment } from "../models/Payment.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const planSchema = {
  body: z.object({
    name: z.string().trim().min(2),
    durationMonths: z.coerce.number().refine((v) => v === 1 || v === 3 || v === 12),
    price: z.coerce.number().min(0),
    description: z.string().trim().min(3),
    benefits: z.array(z.string().trim().min(1)).default([]),
    isActive: z.boolean().optional(),
  }),
};

router.get(
  "/plans",
  attachOptionalUser,
  asyncHandler(async (req, res) => {
    const includeInactive = req.query.includeInactive === "true" && req.user?.role === "ADMIN";
    const filter = includeInactive ? {} : { isActive: true };
    const plans = await MembershipPlan.find(filter).sort({ durationMonths: 1 });
    res.status(200).json(new ApiResponse(200, "Membership plans fetched", plans));
  }),
);

router.post(
  "/plans",
  requireAuth,
  requireRole("ADMIN"),
  validateRequest(planSchema),
  asyncHandler(async (req, res) => {
    const plan = await MembershipPlan.create(req.body);
    res.status(201).json(new ApiResponse(201, "Membership plan created", plan));
  }),
);

router.patch(
  "/plans/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateRequest({ body: planSchema.body.partial() }),
  asyncHandler(async (req, res) => {
    const plan = await MembershipPlan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!plan) throw new ApiError(404, "Membership plan not found", [], "NOT_FOUND");
    res.status(200).json(new ApiResponse(200, "Membership plan updated", plan));
  }),
);

router.post(
  "/purchase",
  requireAuth,
  validateRequest({ body: z.object({ planId: z.string().min(1) }) }),
  asyncHandler(async (req, res) => {
    const plan = await MembershipPlan.findOne({ _id: req.body.planId, isActive: true });
    if (!plan) {
      throw new ApiError(404, "Selected membership plan is unavailable", [], "PLAN_UNAVAILABLE");
    }

    const existingActive = await Membership.findOne({
      userId: req.user._id,
      status: "ACTIVE",
    }).sort({ expiryDate: -1 });

    const membership = await Membership.create({
      userId: req.user._id,
      planId: plan._id,
      planSnapshot: {
        name: plan.name,
        durationMonths: plan.durationMonths,
        price: plan.price,
      },
      status: "PENDING_PAYMENT",
      renewalOfMembershipId: existingActive?._id,
    });

    const payment = await Payment.create({
      userId: req.user._id,
      purchaseType: "MEMBERSHIP",
      purchaseId: membership._id,
      amount: plan.price,
      status: "PENDING",
      statusHistory: [{ status: "PENDING", changedBy: req.user.email }],
    });

    membership.paymentId = payment._id;
    await membership.save();

    res.status(201).json(
      new ApiResponse(201, "Membership purchase initiated. Complete UPI payment.", {
        membership,
        payment,
      }),
    );
  }),
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const memberships = await Membership.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate("planId", "name durationMonths")
      .populate("paymentId", "status amount utrNumber");
    res.status(200).json(new ApiResponse(200, "User memberships fetched", memberships));
  }),
);

router.get(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const records = await Membership.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "name email")
      .populate("planId", "name durationMonths");
    res.status(200).json(new ApiResponse(200, "All memberships fetched", records));
  }),
);

router.patch(
  "/:id/override",
  requireAuth,
  requireRole("ADMIN"),
  validateRequest({
    body: z.object({
      status: z.enum(["PENDING_PAYMENT", "ACTIVE", "EXPIRED", "CANCELLED"]),
      expiryDate: z.string().nullable().optional(),
      reason: z.string().trim().min(5),
    }),
  }),
  asyncHandler(async (req, res) => {
    const membership = await Membership.findById(req.params.id);
    if (!membership) throw new ApiError(404, "Membership not found", [], "NOT_FOUND");

    membership.status = req.body.status;
    if (req.body.expiryDate !== undefined) {
      membership.expiryDate = req.body.expiryDate ? new Date(req.body.expiryDate) : null;
    }
    await membership.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: "MEMBERSHIP_OVERRIDE",
      targetType: "Membership",
      targetId: membership._id.toString(),
      reason: req.body.reason,
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "Membership overridden", membership));
  }),
);

export default router;
