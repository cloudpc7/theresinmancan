import { baseApi } from './baseAPI.js';
import { PRODUCTS } from '../../constants/products.js';
import { sortAvailableFirst } from '../../utils/catalogs.js';
import { searchItems } from '../../utils/searchItems.js';

export const productsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Searches the local catalog. When the backend is ready, replace queryFn with:
    // query: ({ q }) => ({ url: '/products/search', params: { q } }),
    searchProducts: build.query({
      queryFn: ({ q }) => ({ data: sortAvailableFirst(searchItems(PRODUCTS, q, ['name'])) }),
    }),
  }),
});

export const { useSearchProductsQuery } = productsApi;
