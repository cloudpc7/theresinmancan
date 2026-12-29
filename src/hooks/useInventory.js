import { useGetInventoryQuery } from '../store/api/productsApi.js';
import { BUILT_IN_INVENTORY } from '../utils/inventory.js';

// products: every piece. catalogs: every collection, with its pieces.
// They come from the database. Until it answers, and when it can't be reached, they are the ones the site was built with.
export const useInventory = () =>
  useGetInventoryQuery(undefined, { selectFromResult: ({ data = BUILT_IN_INVENTORY }) => data });
