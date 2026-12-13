import { Router } from "express";
import { z } from "zod";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { AuditLog } from "../models/AuditLog.js";
import { Membership } from "../models/Membership.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { Product } from "../models/Product.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addCalendarMonths } from "../utils/dateMath.js";

const router = Router();
router.use(requireAuth);

router.get(
  "/qr-config",
  asyncHandler(async (req, res) => {
    const settings = await SiteSettings.findOne({ key: "SINGLETON" });
    res.status(200).json(
      new ApiResponse(200, "Payment QR configuration fetched", {
        activeQrImage: settings?.paymentConfig?.activeQrImage?.url || "",
        upiId: settings?.paymentConfig?.upiId || "",
        paymentInstructions: settings?.paymentConfig?.paymentInstructions || "",
        isPaymentEnabled: settings?.paymentConfig?.isPaymentEnabled ?? false,
      }),
    );
  }),
);

router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const payments = await Payment.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "User payments fetched", payments));
  }),
);

router.post(
  "/:paymentId/submit",
  uploadSingleImage,
  validateRequest({
    body: z.object({
      utrNumber: z.string().trim().min(6, "Enter a valid UTR/reference number").toUpperCase(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const payment = await Payment.findById(req.params.paymentId);
    if (!payment) throw new ApiError(404, "Payment record not found", [], "NOT_FOUND");
    if (payment.userId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "Access denied", [], "FORBIDDEN");
    }
    if (!["PENDING", "REJECTED"].includes(payment.status)) {
      throw new ApiError(400, "Payment has already been submitted or verified", [], "INVALID_STATE");
    }
    if (!req.file) {
      throw new ApiError(400, "Payment screenshot image is required", [], "SCREENSHOT_REQUIRED");
    }

    const duplicateUtr = await Payment.findOne({
      _id: { $ne: payment._id },
      utrNumber: req.body.utrNumber,
      status: { $in: ["SUBMITTED", "UNDER_REVIEW", "VERIFIED"] },
    });
    if (duplicateUtr) {
      throw new ApiError(409, "This UTR number has already been submitted", [], "DUPLICATE_UTR");
    }

    const screenshot = await uploadBufferToCloudinary(req.file.buffer, "payment-proofs");

    payment.utrNumber = req.body.utrNumber;
    payment.screenshot = screenshot;
    payment.status = "SUBMITTED";
    payment.rejectionReason = undefined;
    payment.statusHistory.push({
      status: "SUBMITTED",
      changedBy: req.user.email,
      changedAt: new Date(),
    });
    await payment.save();

    res.status(200).json(new ApiResponse(200, "Payment proof submitted for verification", payment));
  }),
);

router.get(
  "/",
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const payments = await Payment.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "name email");
    res.status(200).json(new ApiResponse(200, "All payments fetched", payments));
  }),
);

router.get(
  "/:paymentId",
  asyncHandler(async (req, res) => {
    const payment = await Payment.findById(req.params.paymentId).populate("userId", "name email");
    if (!payment) throw new ApiError(404, "Payment not found", [], "NOT_FOUND");
    if (
      req.user.role !== "ADMIN" &&
      payment.userId._id.toString() !== req.user._id.toString()
    ) {
      throw new ApiError(403, "Access denied", [], "FORBIDDEN");
    }
    res.status(200).json(new ApiResponse(200, "Payment fetched", payment));
  }),
);

router.post(
  "/:paymentId/verify",
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const now = new Date();
    // Atomic conditional update prevents duplicate approval race conditions
    const payment = await Payment.findOneAndUpdate(
      {
        _id: req.params.paymentId,
        status: { $in: ["SUBMITTED", "UNDER_REVIEW"] },
      },
      {
        $set: {
          status: "VERIFIED",
          verifiedBy: req.user._id,
          verifiedAt: now,
          rejectionReason: undefined,
        },
        $push: {
          statusHistory: {
            status: "VERIFIED",
            changedBy: req.user.email,
            changedAt: now,
          },
        },
      },
      { new: true },
    );

    if (!payment) {
      throw new ApiError(
        409,
        "Payment cannot be verified (already verified, rejected, or not submitted)",
        [],
        "CONFLICT",
      );
    }

    if (payment.purchaseType === "MEMBERSHIP") {
      const membership = await Membership.findById(payment.purchaseId);
      if (membership) {
        const activeExisting = await Membership.findOne({
          _id: { $ne: membership._id },
          userId: membership.userId,
          status: "ACTIVE",
          expiryDate: { $gt: now },
        }).sort({ expiryDate: -1 });

        const startDate = activeExisting ? activeExisting.expiryDate : now;
        const expiryDate = addCalendarMonths(startDate, membership.planSnapshot.durationMonths);
        membership.startDate = startDate;
        membership.expiryDate = expiryDate;
        membership.status = "ACTIVE";
        await membership.save();
      }
    } else if (payment.purchaseType === "ORDER") {
      const order = await Order.findById(payment.purchaseId);
      if (order) {
        for (const item of order.items) {
          await Product.findOneAndUpdate(
            { _id: item.productId, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
          );
        }
        order.orderStatus = "CONFIRMED";
        await order.save();
      }
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: "PAYMENT_VERIFIED",
      targetType: "Payment",
      targetId: payment._id.toString(),
      reason: `Verified UTR ${payment.utrNumber}`,
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "Payment verified successfully", payment));
  }),
);

router.post(
  "/:paymentId/reject",
  requireRole("ADMIN"),
  validateRequest({
    body: z.object({ rejectionReason: z.string().trim().min(5) }),
  }),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const payment = await Payment.findOneAndUpdate(
      {
        _id: req.params.paymentId,
        status: { $in: ["SUBMITTED", "UNDER_REVIEW"] },
      },
      {
        $set: {
          status: "REJECTED",
          rejectionReason: req.body.rejectionReason,
        },
        $push: {
          statusHistory: {
            status: "REJECTED",
            changedBy: req.user.email,
            reason: req.body.rejectionReason,
            changedAt: now,
          },
        },
      },
      { new: true },
    );

    if (!payment) {
      throw new ApiError(409, "Payment cannot be rejected in its current state", [], "CONFLICT");
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: "PAYMENT_REJECTED",
      targetType: "Payment",
      targetId: payment._id.toString(),
      reason: req.body.rejectionReason,
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "Payment rejected", payment));
  }),
);

export default router;
