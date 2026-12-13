import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { BRAND_CONFIG } from "@/config/brandAssets";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import {
  clearAllCart,
  closeDrawer,
  removeFromCart,
  selectCartItems,
  selectCartSubtotal,
  selectIsCartOpen,
  updateCartQty,
} from "@/store/slices/cartSlice";

export function CartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsCartOpen);
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dispatch(closeDrawer());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/75"
        aria-hidden="true"
        onClick={() => dispatch(closeDrawer())}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#292929] bg-[#080808] text-white"
      >
        <div className="flex items-center justify-between border-b border-[#292929] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#B6FF00]" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold uppercase tracking-wider">Your Cart</h2>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeDrawer())}
            className="flex h-10 w-10 items-center justify-center rounded border border-[#292929] text-[#A1A1AA] transition-colors hover:border-[#B6FF00] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <EmptyState
              title="Your cart is empty"
              description="Add supplements from the Throwback Fitness store to review quantities and checkout."
              action={
                <Button asChild onClick={() => dispatch(closeDrawer())}>
                  <Link to="/supplements">Browse Supplements</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => {
                const unitPrice =
                  product.discountPrice && product.discountPrice < product.price
                    ? product.discountPrice
                    : product.price;
                const imageUrl = product.images[0]?.url || BRAND_CONFIG.defaultProductImage;
                return (
                  <li
                    key={product._id}
                    className="flex gap-4 rounded-md border border-[#292929] bg-[#181818] p-4"
                  >
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-20 w-20 shrink-0 rounded-sm border border-[#292929] object-cover"
                    />

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/supplements/${product.slug}`}
                            onClick={() => dispatch(closeDrawer())}
                            className="font-heading text-sm font-semibold text-white hover:text-[#B6FF00]"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-[#A1A1AA]">
                            ₹{unitPrice.toLocaleString("en-IN")} each
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void dispatch(removeFromCart(product._id))}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-[#A1A1AA] transition-colors hover:bg-[#222222] hover:text-[#EF4444]"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded border border-[#292929] bg-[#111111]">
                          <button
                            type="button"
                            onClick={() =>
                              void dispatch(
                                updateCartQty({ productId: product._id, quantity: quantity - 1 }),
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center text-[#A1A1AA] hover:text-white"
                            aria-label={`Decrease quantity for ${product.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center font-heading text-sm font-semibold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void dispatch(
                                updateCartQty({ productId: product._id, quantity: quantity + 1 }),
                              )
                            }
                            disabled={quantity >= product.stock}
                            className="flex h-9 w-9 items-center justify-center text-[#A1A1AA] hover:text-white disabled:opacity-40"
                            aria-label={`Increase quantity for ${product.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-heading text-sm font-bold text-[#B6FF00]">
                          ₹{(unitPrice * quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t border-[#292929] bg-[#111111] p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#A1A1AA]">Subtotal</span>
              <span className="font-heading text-xl font-bold text-[#B6FF00]">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Shipping charges and final payable total are calculated server-side at checkout.
            </p>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void dispatch(clearAllCart())}
                className="shrink-0"
              >
                Clear
              </Button>
              <Button asChild className="flex-1" onClick={() => dispatch(closeDrawer())}>
                <Link to="/checkout">Proceed to Checkout</Link>
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
