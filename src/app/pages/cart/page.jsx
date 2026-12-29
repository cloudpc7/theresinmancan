import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Cart from './Cart.jsx';
import OrderReceipt from './OrderReceipt.jsx';
import Button from '../../../components/Button.jsx';
import EmptyNote from '../../../components/EmptyNote.jsx';
import { CATALOG_LINK } from '../../../constants/navigation.js';
import { useInventory } from '../../../hooks/useInventory.js';
import { useCreateOrderMutation } from '../../../store/api/ordersApi.js';
import { clearCart, removeFromCart, selectProductIds } from '../../../store/slices/cartSlice.js';
import { getAvailable } from '../../../utils/catalogs.js';
import { pickProducts } from '../../../utils/inventory.js';

export default function CartPage() {
  const dispatch = useDispatch();
  const sectionRef = useRef(null);
  const { products } = useInventory();
  const pieces = pickProducts(products, useSelector(selectProductIds));
  const [message, setMessage] = useState('');
  const [createOrder, { data: order, isLoading, isError }] = useCreateOrderMutation();
  const [receiptOpen, setReceiptOpen] = useState(false);

  // The buttons for these disappear once they are used, so the keyboard focus moves to the section.
  const focusSection = () => sectionRef.current?.focus({ preventScroll: true });

  const remove = ({ id, name }) => {
    focusSection();
    dispatch(removeFromCart(id));
    setMessage(`${name} removed from cart`);
  };

  // The focus moves before the receipt opens, because the browser returns it there when the receipt closes.
  const checkOut = async () => {
    const { data } = await createOrder({ productIds: getAvailable(pieces).map(({ id }) => id) });
    if (!data) return;
    focusSection();
    dispatch(clearCart());
    setReceiptOpen(true);
  };

  // The sides grow on very wide screens, so the cart lines up with the other pages.
  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="cart-title"
      className="flex flex-col gap-6 px-5 py-8 font-body text-body text-black outline-none lg:gap-8 lg:px-[max(5.556vw,(100vw-133rem)/2)] lg:py-20"
    >
      <div className="flex flex-col gap-2">
        <h1 id="cart-title" className="font-display text-h1-mobile text-primary-950 lg:text-h1 min-[150rem]:text-display">
          Your cart
        </h1>
        <p className="text-body-lg">Handmade, one of a kind resin art, ready to catch the light at home.</p>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
      {pieces.length > 0 ? (
        <Cart pieces={pieces} onRemove={remove} onCheckout={checkOut} checkingOut={isLoading} checkoutFailed={isError} />
      ) : (
        <EmptyNote title="Your cart is empty" className="py-16">
          <Button to={CATALOG_LINK.to}>Browse the catalogs</Button>
        </EmptyNote>
      )}
      {order && <OrderReceipt order={order} open={receiptOpen} onClose={() => setReceiptOpen(false)} />}
    </section>
  );
}
