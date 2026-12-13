import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { publicService } from "@/services/publicService";
import type { RootState } from "@/store";
import type { PublicSiteSettings } from "@/types/domain";

interface SiteSettingsState {
  data: PublicSiteSettings | null;
  loaded: boolean;
}

const initialState: SiteSettingsState = {
  data: null,
  loaded: false,
};

export const fetchPublicSiteSettings = createAsyncThunk(
  "siteSettings/fetchPublic",
  async () => publicService.getSiteSettings(),
);

const siteSettingsSlice = createSlice({
  name: "siteSettings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPublicSiteSettings.fulfilled, (state, action) => {
        state.data = action.payload;
        state.loaded = true;
      })
      .addCase(fetchPublicSiteSettings.rejected, (state) => {
        state.loaded = true;
      });
  },
});

export const selectPublicSiteSettings = (state: RootState) => state.siteSettings.data;
export default siteSettingsSlice.reducer;
