import { createSlice } from '@reduxjs/toolkit';

// Every piece is one of a kind, so the cart is a list of product ids with no quantities.
const cartSlice = createSlice({
  name: 'cart',
  initialState: { productIds: [] },
  reducers: {
    addToCart: (state, action) => {
      if (!state.productIds.includes(action.payload)) state.productIds.push(action.payload);
    },
    removeFromCart: (state, action) => {
      state.productIds = state.productIds.filter((id) => id !== action.payload);
    },
    clearCart: (state) => {
      state.productIds = [];
    },
  },
  selectors: {
    selectProductIds: (state) => state.productIds,
    selectIsInCart: (state, id) => state.productIds.includes(id),
  },
});

export const { addToCart, clearCart, removeFromCart } = cartSlice.actions;
export const { selectIsInCart, selectProductIds } = cartSlice.selectors;
export default cartSlice;
