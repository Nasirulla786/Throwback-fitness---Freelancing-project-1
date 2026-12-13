import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "@/services/api";
import type { RootState } from "@/store";
import type { ApiResponse } from "@/types/api";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profileImage?: { url: string; publicId: string };
  addresses?: Array<{
    _id: string;
    label?: string;
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    isDefault: boolean;
  }>;
  role: "USER" | "ADMIN";
  accountStatus: "ACTIVE" | "SUSPENDED";
}

interface AuthState {
  user: AuthUser | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  initialized: false,
  loading: false,
  error: null,
};

function extractErrorMessage(err: unknown, fallback: string): string {
  const anyErr = err as { response?: { data?: { message?: string } }; message?: string };
  return anyErr?.response?.data?.message || anyErr?.message || fallback;
}

export const fetchCurrentUser = createAsyncThunk("auth/me", async () => {
  const res = await apiClient.get<ApiResponse<AuthUser>>("/auth/me");
  return res.data.data;
});

export const loginUser = createAsyncThunk(
  "auth/login",
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await apiClient.post<ApiResponse<AuthUser>>("/auth/login", payload);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, "Login failed"));
    }
  },
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (payload: { name: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await apiClient.post<ApiResponse<AuthUser>>("/auth/register", payload);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, "Registration failed"));
    }
  },
);

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await apiClient.post("/auth/logout");
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.initialized = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Login failed";
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Registration failed";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export const selectAuth = (state: RootState) => state.auth;
export default authSlice.reducer;
