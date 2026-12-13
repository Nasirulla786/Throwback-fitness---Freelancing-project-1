import { createSlice } from "@reduxjs/toolkit";
import type { RootState } from "@/store";

const DEV_PREVIEW_STORAGE_KEY = "tf_admin_dev_preview";

function readInitialDevPreview(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    return window.sessionStorage.getItem(DEV_PREVIEW_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

interface AdminAccessState {
  devPreviewEnabled: boolean;
}

const initialState: AdminAccessState = {
  devPreviewEnabled: readInitialDevPreview(),
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    enableDevPreview(state) {
      if (!import.meta.env.DEV) return;
      state.devPreviewEnabled = true;
      try {
        window.sessionStorage.setItem(DEV_PREVIEW_STORAGE_KEY, "true");
      } catch {
        // Ignore storage errors
      }
    },
    disableDevPreview(state) {
      state.devPreviewEnabled = false;
      try {
        window.sessionStorage.removeItem(DEV_PREVIEW_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    },
  },
});

export const { enableDevPreview, disableDevPreview } = adminSlice.actions;
export const selectHasAdminAccess = (state: RootState) =>
  import.meta.env.DEV && state.admin.devPreviewEnabled;

export default adminSlice.reducer;
