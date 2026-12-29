import { pickProducts } from '../constants/products.js';

export const getSubtotal = (pieces) => pieces.reduce((sum, { price }) => sum + price, 0);

// The answer to a new order, as the backend should give it. Amounts are in US dollars.
// It has no shipping or tax, because those are not decided. A real order adds them as shipping and tax.
export const makeTestOrder = (productIds) => {
  const subtotal = getSubtotal(pickProducts(productIds));
  return { orderId: 'TEST', createdAt: new Date().toISOString(), productIds, subtotal, total: subtotal };
};
