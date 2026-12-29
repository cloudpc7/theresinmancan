import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectIsInCart } from '../store/slices/cartSlice.js';

// The props for a product's "Add to cart" button, and the message for AddedToCart.jsx once it is in the cart.
export function useAddToCart({ id, name }) {
  const dispatch = useDispatch();
  const inCart = useSelector((state) => selectIsInCart(state, id));
  const text = inCart ? 'Added to cart' : 'Add to cart';

  return {
    buttonProps: {
      onClick: () => dispatch(addToCart(id)),
      'aria-label': `${text}: ${name}`,
      children: text,
    },
    message: inCart ? `${name} added to cart` : '',
  };
}
