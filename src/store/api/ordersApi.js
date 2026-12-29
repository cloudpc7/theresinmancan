import { baseApi } from './baseAPI.js';
import { selectInventory } from './productsApi.js';
import { pickProducts } from '../../utils/inventory.js';
import { makeTestOrder } from '../../utils/orders.js';
import { toQueryParams } from '../../utils/toQueryParams.js';
import { TAG, TAG_LIST_ID } from '../constants.js';

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOrder: build.query({
      query: (orderId) => `/orders?orderId=${orderId}`,
      providesTags: (result, error, orderId) => [{ type: TAG.ORDER, id: orderId }],
    }),
    listOrders: build.query({
      query: (args) => ({ url: '/orders/list', params: toQueryParams(args) }),
      providesTags: [{ type: TAG.ORDER, id: TAG_LIST_ID }],
    }),
    searchOrders: build.query({
      query: ({ q, limit }) => ({ url: '/orders/search', params: { q, ...(limit ? { limit } : {}) } }),
      providesTags: [{ type: TAG.ORDER, id: TAG_LIST_ID }],
    }),
    // There is no backend yet. While developing, this answers with a test order, so the receipt can be seen.
    // The live site always asks the backend, so it never thanks someone for an order that nobody received.
    createOrder: build.mutation({
      queryFn: ({ productIds }, api, extraOptions, baseQuery) =>
        import.meta.env.DEV
          ? { data: makeTestOrder(pickProducts(selectInventory(api.getState()).products, productIds)) }
          : baseQuery({ url: '/orders/create', method: 'POST', body: { productIds } }),
      invalidatesTags: [{ type: TAG.ORDER, id: TAG_LIST_ID }],
    }),
    updateOrder: build
    .mutation({
      query: ({ orderId, ...body }) => ({ url: '/orders/update', method: 'POST', body: { orderId, ...body } }),
      invalidatesTags: (result, error, { orderId }) => [{ type: TAG.ORDER, id: orderId }],
    }),
  }),
});

export const { useCreateOrderMutation, useGetOrderQuery, useListOrdersQuery, useUpdateOrderMutation } = ordersApi;