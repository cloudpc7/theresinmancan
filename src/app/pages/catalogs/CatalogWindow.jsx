import { useState } from 'react';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import PieceDetails from './PieceDetails.jsx';
import AddedToCart from '../../../components/AddedToCart.jsx';
import Button from '../../../components/Button.jsx';
import EmptyNote from '../../../components/EmptyNote.jsx';
import FontAwesomeIcon from '../../../components/FontAwesomeIcon.jsx';
import PiecePhoto from '../../../components/PiecePhoto.jsx';
import PieceStatus from '../../../components/PieceStatus.jsx';
import SidePanel from '../../../components/SidePanel.jsx';
import TextLink from '../../../components/TextLink.jsx';
import { useAddToCart } from '../../../hooks/useAddToCart.js';
import { getCatalogStatus } from '../../../utils/catalogs.js';
import { getAskLink } from '../../../utils/contact.js';
import { formatCurrency } from '../../../utils/FormatCurrency.js';

// The whole row opens the details: the button's ::after covers it. "Add to cart" and the links after it sit above that.
function Piece({ piece, autoFocus, onSelect, onKeepShopping }) {
  const { name, price, sold, thumb, photoAlt } = piece;
  const { buttonProps, message } = useAddToCart(piece);

  return (
    <li className="group relative flex flex-wrap items-center gap-3 rounded-card border border-primary-200 bg-white p-3 transition-colors hover:border-primary-700 has-focus-visible:border-primary-700 sm:gap-4">
      <PiecePhoto src={thumb} alt={photoAlt} faded={sold} className="size-20 rounded-thumb p-1 text-h2 sm:size-24" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <button
          type="button"
          autoFocus={autoFocus}
          aria-label={`View details: ${name}`}
          onClick={onSelect}
          className="flex items-start justify-between gap-2 text-left text-label text-primary-950 outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-600"
        >
          {name}
          <FontAwesomeIcon icon={faChevronRight} className="mt-1.25 text-[0.875em] text-primary-700 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </button>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-body-lg">{formatCurrency(price)}</p>
          {!sold && <Button variant="secondary" size="sm" className="relative z-10 min-h-11 whitespace-nowrap" {...buttonProps} />}
        </div>
        <PieceStatus sold={sold} className="self-start" />
      </div>
      {!sold && (
        <AddedToCart
          message={message}
          onKeepShopping={onKeepShopping}
          className="relative z-10 basis-full justify-end border-t border-primary-200 pt-2"
        />
      )}
    </li>
  );
}

// pieceId: the piece whose details are showing. Without one, it lists the whole collection.
// onSelect gets the id of the piece to show. onBack goes from its details to the list.
export default function CatalogWindow({ catalog, pieceId, onSelect, onBack, open, onClose }) {
  const { name, description, pieces } = catalog;
  // Going back puts the focus on the piece you came from, which also scrolls to it.
  const [lastPieceId, setLastPieceId] = useState(pieceId);
  if (pieceId && pieceId !== lastPieceId) setLastPieceId(pieceId);
  const selected = pieces.find(({ id }) => id === pieceId);

  return (
    <SidePanel open={open} onClose={onClose} title={name} subtitle={getCatalogStatus(pieces)}>
      {selected && <PieceDetails piece={selected} onBack={onBack} onKeepShopping={onClose} />}
      {!selected && <p>{description}</p>}
      {!selected && pieces.length > 0 && (
        <ul aria-label="Pieces" className="flex flex-col gap-2 sm:gap-3">
          {pieces.map((piece) => (
            <Piece
              key={piece.id}
              piece={piece}
              autoFocus={piece.id === lastPieceId}
              onSelect={() => onSelect(piece.id)}
              onKeepShopping={onClose}
            />
          ))}
        </ul>
      )}
      {pieces.length === 0 && (
        <EmptyNote title="No pieces listed yet">
          <p>Ask about a piece made for this collection.</p>
          <TextLink href={getAskLink(name)}>Ask about a piece</TextLink>
        </EmptyNote>
      )}
    </SidePanel>
  );
}
