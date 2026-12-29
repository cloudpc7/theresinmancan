import { baseApi } from './baseAPI.js';
import { INVENTORY_URL, TAG } from '../constants.js';
import { sortAvailableFirst } from '../../utils/catalogs.js';
import { fromDocument } from '../../utils/firestore.js';
import { BUILT_IN_INVENTORY, getCatalogLink, readInventory } from '../../utils/inventory.js';
import { searchItems } from '../../utils/searchItems.js';

// Every document in one of the database's collections. 300 is the most that Firestore gives at once.
const loadAll = async (name) => {
  const response = await fetch(`${INVENTORY_URL}/${name}?pageSize=300`);
  if (!response.ok) throw new Error(`The database answered with status ${response.status}.`);
  const { documents = [] } = await response.json();
  return documents.map(fromDocument);
};

export const productsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Loads everything at once, because the pages and the search need all of it. Components use useInventory instead.
    getInventory: build.query({
      queryFn: async () => {
        try {
          const [pieces, collections] = await Promise.all([loadAll('pieces'), loadAll('collections')]);
          const data = readInventory({ pieces, collections });
          if (data.products.length === 0 || data.catalogs.length === 0) throw new Error('The database has no inventory.');
          return { data };
        } catch (error) {
          return { error: { status: 'CUSTOM_ERROR', error: String(error) } };
        }
      },
      // A search from before the answer runs again.
      onQueryStarted: (_, { dispatch, queryFulfilled }) =>
        queryFulfilled.then(
          () => dispatch(baseApi.util.invalidateTags([TAG.PRODUCT_SEARCH])),
          () => {},
        ),
    }),
    // Firestore can't search in names, so this looks through the inventory that is already loaded.
    searchProducts: build.query({
      queryFn: ({ q }, { getState }) => {
        const { products, catalogs } = selectInventory(getState());
        const found = sortAvailableFirst(searchItems(products, q, ['name']));
        return { data: found.map((product) => ({ ...product, link: getCatalogLink(catalogs, product.id) })).filter(({ link }) => link) };
      },
      providesTags: [TAG.PRODUCT_SEARCH],
    }),
  }),
});

// The same as useInventory, for code outside components.
export const selectInventory = (state) => productsApi.endpoints.getInventory.select()(state).data ?? BUILT_IN_INVENTORY;

export const { useGetInventoryQuery, useSearchProductsQuery } = productsApi;
