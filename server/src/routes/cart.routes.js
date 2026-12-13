import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

async function computeCartResponse(userId) {
  const [cart, settings] = await Promise.all([
    Cart.findOne({ userId }).populate("items.productId"),
    SiteSettings.findOne({ key: "SINGLETON" }),
  ]);

  const validItems = (cart?.items || []).filter(
    (item) => item.productId && item.productId.isActive,
  );

  let subtotal = 0;
  const formattedItems = validItems.map((item) => {
    const p = item.productId;
    const unitPrice = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    return {
      product: p,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
    };
  });

  const flatFee = settings?.shippingConfig?.flatShippingFee ?? 0;
  const freeAbove = settings?.shippingConfig?.freeShippingThreshold ?? 0;
  const shippingCharges =
    subtotal === 0 ? 0 : freeAbove > 0 && subtotal >= freeAbove ? 0 : flatFee;

  return {
    items: formattedItems,
    subtotal,
    shippingCharges,
    totalAmount: subtotal + shippingCharges,
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const summary = await computeCartResponse(req.user._id);
    res.status(200).json(new ApiResponse(200, "Cart fetched", summary));
  }),
);

router.post(
  "/items",
  validateRequest({
    body: z.object({
      productId: z.string().min(1),
      quantity: z.coerce.number().int().min(1).default(1),
    }),
  }),
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ _id: req.body.productId, isActive: true });
    if (!product || product.stock <= 0) {
      throw new ApiError(400, "Product is out of stock or unavailable", [], "OUT_OF_STOCK");
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existing = cart.items.find((i) => i.productId.toString() === product._id.toString());
    if (existing) {
      existing.quantity = Math.min(existing.quantity + req.body.quantity, product.stock);
    } else {
      cart.items.push({
        productId: product._id,
        quantity: Math.min(req.body.quantity, product.stock),
      });
    }

    await cart.save();
    const summary = await computeCartResponse(req.user._id);
    res.status(200).json(new ApiResponse(200, "Item added to cart", summary));
  }),
);

router.patch(
  "/items/:productId",
  validateRequest({
    body: z.object({ quantity: z.coerce.number().int().min(0) }),
  }),
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) throw new ApiError(404, "Cart not found", [], "NOT_FOUND");

    if (req.body.quantity <= 0) {
      cart.items = cart.items.filter(
        (i) => i.productId.toString() !== req.params.productId,
      );
    } else {
      const product = await Product.findById(req.params.productId);
      const maxStock = product ? product.stock : req.body.quantity;
      const item = cart.items.find((i) => i.productId.toString() === req.params.productId);
      if (item) {
        item.quantity = Math.min(req.body.quantity, maxStock);
      }
    }

    await cart.save();
    const summary = await computeCartResponse(req.user._id);
    res.status(200).json(new ApiResponse(200, "Cart updated", summary));
  }),
);

router.delete(
  "/items/:productId",
  asyncHandler(async (req, res) => {
    await Cart.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { items: { productId: req.params.productId } } },
    );
    const summary = await computeCartResponse(req.user._id);
    res.status(200).json(new ApiResponse(200, "Item removed", summary));
  }),
);

router.delete(
  "/",
  asyncHandler(async (req, res) => {
    await Cart.findOneAndUpdate({ userId: req.user._id }, { $set: { items: [] } });
    const summary = await computeCartResponse(req.user._id);
    res.status(200).json(new ApiResponse(200, "Cart cleared", summary));
  }),
);

export default router;
