import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { apiClient } from "@/services/api";
import type { RootState } from "@/store";
import type { ApiResponse } from "@/types/api";
import type { CartItem, SupplementProduct } from "@/types/domain";

interface ServerCartSummary {
  items: Array<{
    product: SupplementProduct;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  shippingCharges: number;
  totalAmount: number;
}

interface CartState {
  items: CartItem[];
  shippingCharges: number;
  isDrawerOpen: boolean;
  syncing: boolean;
}

const initialState: CartState = {
  items: [],
  shippingCharges: 0,
  isDrawerOpen: false,
  syncing: false,
};

export const fetchServerCart = createAsyncThunk("cart/fetchServer", async () => {
  const res = await apiClient.get<ApiResponse<ServerCartSummary>>("/cart");
  return res.data.data;
});

export const addToCart = createAsyncThunk(
  "cart/add",
  async (
    { product, quantity = 1 }: { product: SupplementProduct; quantity?: number },
    { getState, dispatch },
  ) => {
    const state = getState() as RootState;
    if (state.auth.user) {
      const res = await apiClient.post<ApiResponse<ServerCartSummary>>("/cart/items", {
        productId: product._id,
        quantity,
      });
      return { server: res.data.data };
    }
    dispatch(addGuestItem({ product, quantity }));
    return { server: null };
  },
);

export const updateCartQty = createAsyncThunk(
  "cart/updateQty",
  async (
    { productId, quantity }: { productId: string; quantity: number },
    { getState, dispatch },
  ) => {
    const state = getState() as RootState;
    if (state.auth.user) {
      const res = await apiClient.patch<ApiResponse<ServerCartSummary>>(
        `/cart/items/${productId}`,
        { quantity },
      );
      return { server: res.data.data };
    }
    dispatch(updateGuestQuantity({ productId, quantity }));
    return { server: null };
  },
);

export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (productId: string, { getState, dispatch }) => {
    const state = getState() as RootState;
    if (state.auth.user) {
      const res = await apiClient.delete<ApiResponse<ServerCartSummary>>(
        `/cart/items/${productId}`,
      );
      return { server: res.data.data };
    }
    dispatch(removeGuestItem(productId));
    return { server: null };
  },
);

export const clearAllCart = createAsyncThunk(
  "cart/clearAll",
  async (_, { getState, dispatch }) => {
    const state = getState() as RootState;
    if (state.auth.user) {
      await apiClient.delete("/cart");
    }
    dispatch(clearCart());
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addGuestItem(
      state,
      action: PayloadAction<{ product: SupplementProduct; quantity?: number }>,
    ) {
      const { product, quantity = 1 } = action.payload;
      if (product.stock <= 0) return;

      const existing = state.items.find((item) => item.product._id === product._id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, product.stock);
      } else {
        state.items.push({
          product,
          quantity: Math.min(Math.max(1, quantity), product.stock),
        });
      }
      state.isDrawerOpen = true;
    },
    updateGuestQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) {
      const { productId, quantity } = action.payload;
      const item = state.items.find((entry) => entry.product._id === productId);
      if (!item) return;

      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.product._id !== productId);
      } else {
        item.quantity = Math.min(quantity, item.product.stock);
      }
    },
    removeGuestItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter((entry) => entry.product._id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
      state.shippingCharges = 0;
    },
    openDrawer(state) {
      state.isDrawerOpen = true;
    },
    closeDrawer(state) {
      state.isDrawerOpen = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServerCart.fulfilled, (state, action) => {
        state.items = action.payload.items.map((entry) => ({
          product: entry.product,
          quantity: entry.quantity,
        }));
        state.shippingCharges = action.payload.shippingCharges;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        if (action.payload.server) {
          state.items = action.payload.server.items.map((entry) => ({
            product: entry.product,
            quantity: entry.quantity,
          }));
          state.shippingCharges = action.payload.server.shippingCharges;
          state.isDrawerOpen = true;
        }
      })
      .addCase(updateCartQty.fulfilled, (state, action) => {
        if (action.payload.server) {
          state.items = action.payload.server.items.map((entry) => ({
            product: entry.product,
            quantity: entry.quantity,
          }));
          state.shippingCharges = action.payload.server.shippingCharges;
        }
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        if (action.payload.server) {
          state.items = action.payload.server.items.map((entry) => ({
            product: entry.product,
            quantity: entry.quantity,
          }));
          state.shippingCharges = action.payload.server.shippingCharges;
        }
      });
  },
});

export const {
  addGuestItem,
  updateGuestQuantity,
  removeGuestItem,
  clearCart,
  openDrawer,
  closeDrawer,
} = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectIsCartOpen = (state: RootState) => state.cart.isDrawerOpen;
export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartSubtotal = (state: RootState) =>
  state.cart.items.reduce((sum, item) => {
    const unitPrice =
      item.product.discountPrice && item.product.discountPrice < item.product.price
        ? item.product.discountPrice
        : item.product.price;
    return sum + unitPrice * item.quantity;
  }, 0);

export default cartSlice.reducer;
