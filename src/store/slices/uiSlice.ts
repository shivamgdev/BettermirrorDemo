import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UIState } from "../../types";

const initialState: UIState = {
  isAddingTask: false,
  selectedPriority: "medium",
  theme: "light",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleAddingTask: (state) => {
      state.isAddingTask = !state.isAddingTask;
    },

    setSelectedPriority: (
      state,
      action: PayloadAction<UIState["selectedPriority"]>
    ) => {
      state.selectedPriority = action.payload;
    },

    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
  },
});

export const { toggleAddingTask, setSelectedPriority, toggleTheme } =
  uiSlice.actions;
export default uiSlice.reducer;
