import { useSelector } from 'react-redux';
import { useInventory } from './useInventory.js';
import { selectProductIds } from '../store/slices/cartSlice.js';
import { pickProducts } from '../utils/inventory.js';

// The pieces in the cart, in the order they were added. One that is no longer in the inventory is left out.
export function useCartPieces() {
  const { products } = useInventory();
  return pickProducts(products, useSelector(selectProductIds));
}
