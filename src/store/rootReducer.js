import { combineReducers } from '@reduxjs/toolkit';
import { baseApi } from './api/baseAPI.js';
import cartSlice from './slices/cartSlice.js';
import navigationSlice from './slices/navigationSlice.js';
import productSearchSlice from './slices/productSearchSlice.js';

export const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  [cartSlice.name]: cartSlice.reducer,
  [navigationSlice.name]: navigationSlice.reducer,
  [productSearchSlice.name]: productSearchSlice.reducer,
});