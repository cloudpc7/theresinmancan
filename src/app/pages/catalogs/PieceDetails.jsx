import { useId } from 'react';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import AddedToCart from '../../../components/AddedToCart.jsx';
import Button from '../../../components/Button.jsx';
import FontAwesomeIcon from '../../../components/FontAwesomeIcon.jsx';
import PiecePhoto from '../../../components/PiecePhoto.jsx';
import { useAddToCart } from '../../../hooks/useAddToCart.js';
import { formatCurrency } from '../../../utils/FormatCurrency.js';

function Fact({ label, children }) {
  const id = useId();

  return (
    <div className="flex gap-4 border-t border-primary-200 py-3">
      <dt id={id} className="w-14 shrink-0 text-label text-primary-950">
        {label}
      </dt>
      <dd aria-labelledby={id}>{children}</dd>
    </div>
  );
}

// Everything about one piece. It takes the place of the list in the collection's panel.
export default function PieceDetails({ piece, onBack, onKeepShopping }) {
  const { name, price, sold, thumb, photoAlt, size, light, about } = piece;
  const { buttonProps, message } = useAddToCart(piece);

  return (
    <article className="flex flex-col gap-4">
      {/* It takes the focus from the piece that was clicked, which is gone now. */}
      <button
        type="button"
        autoFocus
        onClick={onBack}
        className="flex items-center gap-2 self-start rounded-small py-1 text-label text-primary-700 transition-colors hover:text-primary-950 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary-600"
      >
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to all pieces
      </button>

      <PiecePhoto src={thumb} alt={photoAlt} className="h-[min(20rem,40svh)] w-full rounded-panel p-4 text-display" />

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-h2 text-primary-950">{name}</h3>
        <div className="flex items-center gap-3">
          <p className="text-h3">{formatCurrency(price)}</p>
          <p className="rounded-full bg-gold-100 px-3 py-1 text-body-sm text-primary-950">{sold ? 'Sold' : 'Available'}</p>
        </div>
      </div>

      {!sold && (
        <>
          <Button className="w-full" {...buttonProps} />
          <AddedToCart message={message} onKeepShopping={onKeepShopping} className="justify-center" />
        </>
      )}

      <p>{about}</p>

      {(size || light) && (
        <dl>
          {size && <Fact label="Size">{size}</Fact>}
          {light && <Fact label="Light">{light}</Fact>}
        </dl>
      )}
    </article>
  );
}
