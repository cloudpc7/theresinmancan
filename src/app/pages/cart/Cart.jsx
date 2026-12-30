import { useId } from 'react';
import { Link } from 'react-router';
import Button from '../../../components/Button.jsx';
import PiecePhoto from '../../../components/PiecePhoto.jsx';
import TextLink from '../../../components/TextLink.jsx';
import { EMAIL } from '../../../constants/contact.js';
import { CATALOG_LINK } from '../../../constants/navigation.js';
import { SHIPPING_RATE } from '../../../constants/shipping.js';
import { getAvailable } from '../../../utils/catalogs.js';
import { getOrderLink, getShippingLink } from '../../../utils/contact.js';
import { formatCurrency } from '../../../utils/FormatCurrency.js';
import { getSubtotal } from '../../../utils/orders.js';

function CartLine({ piece, onRemove }) {
  const { name, price, sold, thumb, photoAlt } = piece;

  return (
    <li className="flex items-center gap-4 border-b border-primary-200 py-4 min-[112.5rem]:gap-6 min-[112.5rem]:py-6">
      <PiecePhoto src={thumb} alt={photoAlt} className="size-24 rounded-thumb p-1 text-h2 min-[112.5rem]:size-32" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <p className="text-label text-primary-950 min-[112.5rem]:text-card">{name}</p>
        <p className="text-body-lg">{sold ? 'Sold' : formatCurrency(price)}</p>
        <TextLink as="button" type="button" aria-label={`Remove: ${name}`} onClick={onRemove}>
          Remove
        </TextLink>
      </div>
    </li>
  );
}

// The cost of shipping shows once constants/shipping.js has one. It says nothing about taxes yet: see docs/catalog-page-todo.md.
function OrderSummary({ pieces, onCheckout, checkingOut, checkoutFailed }) {
  const titleId = useId();
  const names = pieces.map(({ name }) => name);

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-window border border-primary-200 bg-white p-6 shadow-summary lg:self-start lg:p-8"
    >
      <h2 id={titleId} className="font-display text-h3 text-primary-950">
        Order summary
      </h2>
      <dl className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-body-lg">Subtotal</dt>
          <dd className="font-display text-h3 text-primary-950">{formatCurrency(getSubtotal(pieces))}</dd>
        </div>
        {SHIPPING_RATE && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-body-lg">Shipping</dt>
            <dd className="text-body-lg text-primary-950">{SHIPPING_RATE}</dd>
          </div>
        )}
      </dl>
      <p className="border-t border-primary-200 pt-4">
        {SHIPPING_RATE ? 'Need something else? Write to ' : 'Questions about shipping? Write to '}
        <TextLink href={getShippingLink(names)}>{EMAIL}</TextLink>
      </p>
      <Button loading={checkingOut} disabled={pieces.length === 0} onClick={onCheckout}>
        Checkout
      </Button>
      {checkoutFailed && (
        <div role="alert" className="flex flex-col items-start gap-1 rounded-card bg-gold-100 p-4 text-primary-950">
          <p>Checkout isn&apos;t working right now. Your pieces are still in the cart.</p>
          <TextLink href={getOrderLink(names)}>Order by email</TextLink>
        </div>
      )}
      <TextLink as={Link} to={CATALOG_LINK.to} className="self-center">
        Keep shopping
      </TextLink>
    </section>
  );
}

// The pieces in the cart, with the total and Checkout beside them on wide screens and under them on phones.
// A piece can be sold to someone else in the meantime. It stays in the list and says so, but isn't part of the order.
export default function Cart({ pieces, onRemove, ...checkout }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_clamp(20rem,28vw,34rem)] lg:gap-20">
      <ul aria-label="Pieces in your cart" className="border-t border-primary-200 lg:self-start">
        {pieces.map((piece) => (
          <CartLine key={piece.id} piece={piece} onRemove={() => onRemove(piece)} />
        ))}
      </ul>
      <OrderSummary pieces={getAvailable(pieces)} {...checkout} />
    </div>
  );
}
