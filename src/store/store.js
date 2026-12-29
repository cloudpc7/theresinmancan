import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseAPI.js';
import { rootReducer } from './rootReducer.js';

/** Builds a store. Tests call it with their own preloaded state; the app calls it once, below. */
export const setupStore = (preloadedState) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });

export const store = setupStore();

export default store;
