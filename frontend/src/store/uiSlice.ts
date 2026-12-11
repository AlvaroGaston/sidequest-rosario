import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Toast {
  id: number;
  kind: "success" | "error" | "info";
  message: string;
}

interface UiState {
  toasts: Toast[];
}

const initialState: UiState = { toasts: [] };
let nextId = 1;

/** Estado global de interfaz: notificaciones (toasts) que se muestran en cualquier pantalla. */
const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    showToast: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts.push(action.payload);
      },
      prepare(message: string, kind: Toast["kind"] = "success") {
        return { payload: { id: nextId++, kind, message } };
      },
    },
    dismissToast(state, action: PayloadAction<number>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { showToast, dismissToast } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
