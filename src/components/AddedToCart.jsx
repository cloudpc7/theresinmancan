import { Link } from 'react-router';
import TextLink from './TextLink.jsx';
import { CART_LINK, CATALOG_LINK } from '../constants/navigation.js';
import { classNames } from '../utils/classNames.js';

// Goes next to every "Add to cart" button. Once the piece is in the cart, it tells screen readers and offers what to do next.
// message: from useAddToCart, empty until then.
// onKeepShopping: for a panel over the catalog, which only has to close. Without it, the link goes to the catalog.
export default function AddedToCart({ message, onKeepShopping, className }) {
  const keepShopping = onKeepShopping ? { as: 'button', type: 'button', onClick: onKeepShopping } : { as: Link, to: CATALOG_LINK.to };

  return (
    <>
      <p role="status" className="sr-only">
        {message}
      </p>
      {message && (
        <div className={classNames('flex flex-wrap items-center gap-x-6 gap-y-1', className)}>
          <TextLink as={Link} to={CART_LINK.to}>
            View cart
          </TextLink>
          <TextLink {...keepShopping}>Keep shopping</TextLink>
        </div>
      )}
    </>
  );
}
