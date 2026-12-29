import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_REDUCER_PATH, API_BASE_URL, TAG } from '../constants.js';

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  // TODO: once src/firebase/client.js exists, import `auth` from it and restore:
  // prepareHeaders: async (headers) => {
  //   const token = await auth.currentUser?.getIdToken();
  //   if (token) headers.set('Authorization', `Bearer ${token}`);
  //   return headers;
  // },
});

// Backend envelope is { ok, data | error, requestId }; unwrap it once here.
const baseQueryWithEnvelope = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  if (result.error) return { error: result.error.data?.error ?? result.error };
  return { data: result.data?.data ?? result.data };
};

export const baseApi = createApi({
  reducerPath: API_REDUCER_PATH,
  baseQuery: baseQueryWithEnvelope,
  tagTypes: Object.values(TAG),
  endpoints: () => ({}), // features add endpoints with injectEndpoints
});