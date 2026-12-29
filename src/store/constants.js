export const API_REDUCER_PATH = 'api';
// Set VITE_API_BASE_URL in .env.local when the backend is on another origin.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

// The inventory database, which anyone can read: see docs/inventory.md. Its address also has to be in the
// Content-Security-Policy in firebase.json. Set VITE_INVENTORY_URL to use another one.
export const INVENTORY_URL =
  import.meta.env.VITE_INVENTORY_URL || 'https://firestore.googleapis.com/v1/projects/resinmancan/databases/(default)/documents';

// RTK Query cache tags.
export const TAG = { ORDER: 'Order', PRODUCT_SEARCH: 'ProductSearch' };
export const TAG_LIST_ID = 'LIST';
