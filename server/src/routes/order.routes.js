import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { AuditLog } from "../models/AuditLog.js";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

const checkoutSchema = {
  body: z.object({
    shippingAddress: z.object({
      fullName: z.string().trim().min(2),
      phone: z.string().trim().min(6),
      line1: z.string().trim().min(3),
      line2: z.string().trim().optional().default(""),
      city: z.string().trim().min(2),
      state: z.string().trim().min(2),
      postalCode: z.string().trim().min(4),
    }),
  }),
};

router.post(
  "/",
  validateRequest(checkoutSchema),
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user._id }).populate("items.productId");
    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, "Your cart is empty", [], "EMPTY_CART");
    }

    let subtotal = 0;
    const orderItems = [];

    for (const entry of cart.items) {
      const p = entry.productId;
      if (!p || !p.isActive || p.stock < entry.quantity) {
        throw new ApiError(
          400,
          `Insufficient stock for ${p?.name || "product"}`,
          [],
          "INSUFFICIENT_STOCK",
        );
      }
      const discountedUnitPrice =
        p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
      const lineTotal = discountedUnitPrice * entry.quantity;
      subtotal += lineTotal;
      orderItems.push({
        productId: p._id,
        name: p.name,
        SKU: p.SKU,
        unitPrice: p.price,
        discountedUnitPrice,
        quantity: entry.quantity,
        lineTotal,
      });
    }

    const settings = await SiteSettings.findOne({ key: "SINGLETON" });
    const flatFee = settings?.shippingConfig?.flatShippingFee ?? 0;
    const freeAbove = settings?.shippingConfig?.freeShippingThreshold ?? 0;
    const shippingCharges = freeAbove > 0 && subtotal >= freeAbove ? 0 : flatFee;
    const totalAmount = subtotal + shippingCharges;

    const orderNumber = `TF-ORD-${Date.now()}`;
    const order = await Order.create({
      orderNumber,
      userId: req.user._id,
      items: orderItems,
      subtotal,
      shippingCharges,
      totalAmount,
      shippingAddress: req.body.shippingAddress,
      orderStatus: "PENDING_PAYMENT",
    });

    const payment = await Payment.create({
      userId: req.user._id,
      purchaseType: "ORDER",
      purchaseId: order._id,
      amount: totalAmount,
      status: "PENDING",
      statusHistory: [{ status: "PENDING", changedBy: req.user.email }],
    });

    order.paymentId = payment._id;
    await order.save();

    cart.items = [];
    await cart.save();

    res.status(201).json(new ApiResponse(201, "Order created. Complete UPI payment.", { order, payment }));
  }),
);

router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate("paymentId", "status utrNumber amount");
    res.status(200).json(new ApiResponse(200, "User orders fetched", orders));
  }),
);

router.get(
  "/",
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.orderStatus = req.query.status;
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "name email")
      .populate("paymentId", "status utrNumber amount");
    res.status(200).json(new ApiResponse(200, "All orders fetched", orders));
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
      .populate("userId", "name email")
      .populate("paymentId", "status utrNumber amount");
    if (!order) throw new ApiError(404, "Order not found", [], "NOT_FOUND");
    if (
      req.user.role !== "ADMIN" &&
      order.userId._id.toString() !== req.user._id.toString()
    ) {
      throw new ApiError(403, "Access denied", [], "FORBIDDEN");
    }
    res.status(200).json(new ApiResponse(200, "Order fetched", order));
  }),
);

router.patch(
  "/:id/status",
  requireRole("ADMIN"),
  validateRequest({
    body: z.object({
      orderStatus: z.enum([
        "PENDING_PAYMENT",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
      ]),
    }),
  }),
  asyncHandler(async (req, res) => {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true },
    );
    if (!order) throw new ApiError(404, "Order not found", [], "NOT_FOUND");

    await AuditLog.create({
      actorId: req.user._id,
      action: "ORDER_STATUS_UPDATED",
      targetType: "Order",
      targetId: order._id.toString(),
      reason: `Fulfilment status updated to ${req.body.orderStatus}`,
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "Order status updated", order));
  }),
);

export default router;
