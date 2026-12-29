export const API_REDUCER_PATH = 'api';
// Set VITE_API_BASE_URL in .env.local when the backend is on another origin.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

// RTK Query cache tags.
export const TAG = { ORDER: 'Order' };
export const TAG_LIST_ID = 'LIST';
