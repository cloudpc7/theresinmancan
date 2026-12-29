import { createSlice } from '@reduxjs/toolkit';

const productSearchSlice = createSlice({
  name: 'productSearch',
  initialState: { query: '' },
  reducers: {
    setProductSearch: (state, action) => {
      state.query = action.payload;
    },
  },
  selectors: {
    selectProductSearch: (state) => state.query,
  },
});

export const { setProductSearch } = productSearchSlice.actions;
export const { selectProductSearch } = productSearchSlice.selectors;
export default productSearchSlice;
