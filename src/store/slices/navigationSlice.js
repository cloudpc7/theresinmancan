import { createSlice } from '@reduxjs/toolkit';

// Only one panel ('menu' or 'search') is open at a time; null means both are closed.
const navigationSlice = createSlice({
  name: 'navigation',
  initialState: { openPanel: null },
  reducers: {
    togglePanel: (state, action) => {
      state.openPanel = state.openPanel === action.payload ? null : action.payload;
    },
    closePanel: (state) => {
      state.openPanel = null;
    },
  },
  selectors: {
    selectOpenPanel: (state) => state.openPanel,
  },
});

export const { togglePanel, closePanel } = navigationSlice.actions;
export const { selectOpenPanel } = navigationSlice.selectors;
export default navigationSlice;
