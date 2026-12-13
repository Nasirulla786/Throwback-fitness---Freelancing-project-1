import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "@/store/slices/adminSlice";
import authReducer from "@/store/slices/authSlice";
import cartReducer from "@/store/slices/cartSlice";
import membershipSelectionReducer from "@/store/slices/membershipSelectionSlice";
import siteSettingsReducer from "@/store/slices/siteSettingsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    membershipSelection: membershipSelectionReducer,
    siteSettings: siteSettingsReducer,
    admin: adminReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
