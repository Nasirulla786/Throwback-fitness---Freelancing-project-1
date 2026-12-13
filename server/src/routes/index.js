import { Router } from "express";
import adminRoutes from "./admin.routes.js";
import authRoutes from "./auth.routes.js";
import cartRoutes from "./cart.routes.js";
import facilityRoutes from "./facility.routes.js";
import healthRoutes from "./health.routes.js";
import membershipRoutes from "./membership.routes.js";
import orderRoutes from "./order.routes.js";
import paymentRoutes from "./payment.routes.js";
import productRoutes from "./product.routes.js";
import ptRoutes from "./pt.routes.js";
import siteSettingsRoutes from "./siteSettings.routes.js";
import userRoutes from "./user.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/memberships", membershipRoutes);
router.use("/products", productRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);
router.use("/pt", ptRoutes);
router.use("/facilities", facilityRoutes);
router.use("/site-settings", siteSettingsRoutes);
router.use("/admin", adminRoutes);

export default router;
