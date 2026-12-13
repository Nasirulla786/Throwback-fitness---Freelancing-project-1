import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store";

interface MembershipSelectionState {
  selectedPlanId: string | null;
}

const initialState: MembershipSelectionState = {
  selectedPlanId: null,
};

const membershipSelectionSlice = createSlice({
  name: "membershipSelection",
  initialState,
  reducers: {
    selectPlan(state, action: PayloadAction<string>) {
      state.selectedPlanId = action.payload;
    },
    clearSelectedPlan(state) {
      state.selectedPlanId = null;
    },
  },
});

export const { selectPlan, clearSelectedPlan } = membershipSelectionSlice.actions;
export const selectSelectedPlanId = (state: RootState) =>
  state.membershipSelection.selectedPlanId;

export default membershipSelectionSlice.reducer;
