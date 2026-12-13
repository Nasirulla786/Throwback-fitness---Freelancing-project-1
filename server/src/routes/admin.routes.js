import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { AuditLog } from "../models/AuditLog.js";
import { Membership } from "../models/Membership.js";
import { Order } from "../models/Order.js";
import { PTApplication } from "../models/PTApplication.js";
import { Payment } from "../models/Payment.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

router.get(
  "/stats",
  asyncHandler(async (req, res) => {
    const [
      totalUsers,
      activeMemberships,
      expiredMemberships,
      pendingPayments,
      pendingPTApplications,
      totalProducts,
      totalOrders,
      verifiedRevenueAgg,
      recentOrders,
      recentRegistrations,
    ] = await Promise.all([
      User.countDocuments({ role: "USER" }),
      Membership.countDocuments({ status: "ACTIVE" }),
      Membership.countDocuments({ status: "EXPIRED" }),
      Payment.countDocuments({ status: { $in: ["SUBMITTED", "UNDER_REVIEW"] } }),
      PTApplication.countDocuments({ status: "PENDING" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Payment.aggregate([
        { $match: { status: "VERIFIED" } },
        { $group: { _id: "$purchaseType", total: { $sum: "$amount" } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate("userId", "name email"),
      User.find({ role: "USER" }).sort({ createdAt: -1 }).limit(5),
    ]);

    let verifiedRevenue = 0;
    let membershipRevenue = 0;
    let orderRevenue = 0;
    for (const row of verifiedRevenueAgg) {
      verifiedRevenue += row.total;
      if (row._id === "MEMBERSHIP") membershipRevenue = row.total;
      if (row._id === "ORDER") orderRevenue = row.total;
    }

    res.status(200).json(
      new ApiResponse(200, "Admin stats fetched", {
        totalUsers,
        activeMemberships,
        expiredMemberships,
        pendingPayments,
        pendingPTApplications,
        totalProducts,
        totalOrders,
        verifiedRevenue,
        membershipRevenue,
        orderRevenue,
        recentOrders,
        recentRegistrations,
      }),
    );
  }),
);

router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const filter = { role: "USER" };
    if (req.query.status) filter.accountStatus = req.query.status;
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, "Users fetched", users));
  }),
);

router.get(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new ApiError(404, "User not found", [], "NOT_FOUND");
    const [memberships, orders, ptApplications] = await Promise.all([
      Membership.find({ userId: user._id }).sort({ createdAt: -1 }),
      Order.find({ userId: user._id }).sort({ createdAt: -1 }),
      PTApplication.find({ userId: user._id })
        .populate("packageId", "name")
        .sort({ createdAt: -1 }),
    ]);
    res.status(200).json(
      new ApiResponse(200, "User details fetched", {
        user,
        memberships,
        orders,
        ptApplications,
      }),
    );
  }),
);

router.patch(
  "/users/:id/status",
  validateRequest({
    body: z.object({
      accountStatus: z.enum(["ACTIVE", "SUSPENDED"]),
      reason: z.string().trim().optional().default(""),
    }),
  }),
  asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { accountStatus: req.body.accountStatus },
      { new: true },
    );
    if (!user) throw new ApiError(404, "User not found", [], "NOT_FOUND");

    await AuditLog.create({
      actorId: req.user._id,
      action: req.body.accountStatus === "SUSPENDED" ? "USER_SUSPENDED" : "USER_REACTIVATED",
      targetType: "User",
      targetId: user._id.toString(),
      reason: req.body.reason,
      ipAddress: req.ip,
    });

    res.status(200).json(new ApiResponse(200, "User status updated", user));
  }),
);

router.get(
  "/audit-logs",
  asyncHandler(async (req, res) => {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("actorId", "name email");
    res.status(200).json(new ApiResponse(200, "Audit logs fetched", logs));
  }),
);

export default router;
