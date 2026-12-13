import { Router } from "express";
import { z } from "zod";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { sendEmail } from "../config/mailer.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { authRateLimiter } from "../middleware/rateLimit.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { AuditLog } from "../models/AuditLog.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/public",
  asyncHandler(async (req, res) => {
    const settings = await SiteSettings.findOne({ key: "SINGLETON" });
    res.status(200).json(
      new ApiResponse(200, "Public site settings fetched", {
        businessInfo: settings?.businessInfo ?? {
          gymName: "Throwback Fitness",
          tagline: "Train Hard. Transform Strong.",
        },
        shippingConfig: settings?.shippingConfig ?? {
          flatShippingFee: 0,
          freeShippingThreshold: 0,
          pickupAvailable: true,
        },
        policies: settings?.policies ?? {},
        isPaymentEnabled: settings?.paymentConfig?.isPaymentEnabled ?? false,
      }),
    );
  }),
);

router.post(
  "/contact",
  authRateLimiter,
  validateRequest({
    body: z.object({
      name: z.string().trim().min(2),
      email: z.string().trim().email(),
      subject: z.string().trim().min(3),
      message: z.string().trim().min(10),
    }),
  }),
  asyncHandler(async (req, res) => {
    const settings = await SiteSettings.findOne({ key: "SINGLETON" });
    const targetEmail = settings?.businessInfo?.email || "contact@throwbackfitness.local";
    await sendEmail({
      to: targetEmail,
      subject: `[Contact Inquiry] ${req.body.subject}`,
      text: `From: ${req.body.name} (${req.body.email})\n\n${req.body.message}`,
    });
    res.status(200).json(new ApiResponse(200, "Inquiry received", null));
  }),
);

router.get(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    let settings = await SiteSettings.findOne({ key: "SINGLETON" });
    if (!settings) {
      settings = await SiteSettings.create({ key: "SINGLETON" });
    }
    res.status(200).json(new ApiResponse(200, "Site settings fetched", settings));
  }),
);

router.patch(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const settings = await SiteSettings.findOneAndUpdate(
      { key: "SINGLETON" },
      { ...req.body, updatedBy: req.user._id },
      { new: true, upsert: true },
    );

    await AuditLog.create({
      actorId: req.user._id,
      action: "SITE_SETTINGS_UPDATED",
      targetType: "SiteSettings",
      targetId: settings._id.toString(),
      reason: "Updated gym & store settings",
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "Site settings updated", settings));
  }),
);

router.put(
  "/qr",
  requireAuth,
  requireRole("ADMIN"),
  uploadSingleImage,
  asyncHandler(async (req, res) => {
    let settings = await SiteSettings.findOne({ key: "SINGLETON" });
    if (!settings) settings = new SiteSettings({ key: "SINGLETON" });

    if (req.file) {
      settings.paymentConfig.activeQrImage = await uploadBufferToCloudinary(
        req.file.buffer,
        "qr",
      );
    }
    if (req.body.upiId !== undefined) settings.paymentConfig.upiId = req.body.upiId;
    if (req.body.paymentInstructions !== undefined) {
      settings.paymentConfig.paymentInstructions = req.body.paymentInstructions;
    }
    if (req.body.isPaymentEnabled !== undefined) {
      settings.paymentConfig.isPaymentEnabled =
        req.body.isPaymentEnabled === true || req.body.isPaymentEnabled === "true";
    }
    settings.updatedBy = req.user._id;
    await settings.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: "QR_UPDATED",
      targetType: "SiteSettings",
      targetId: settings._id.toString(),
      reason: "Updated active UPI QR configuration",
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "UPI QR configuration updated", settings));
  }),
);

export default router;
