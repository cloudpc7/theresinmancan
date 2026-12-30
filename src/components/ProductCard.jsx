import { Link } from 'react-router';
import AddedToCart from './AddedToCart.jsx';
import Button from './Button.jsx';
import Card from './Card.jsx';
import PiecePhoto from './PiecePhoto.jsx';
import { useAddToCart } from '../hooks/useAddToCart.js';
import { OPEN_IN_PLACE } from '../hooks/useCatalogPanel.js';
import { formatCurrency } from '../utils/FormatCurrency.js';

// The title's ::after covers the card, so the photo opens the details too.
function DetailsLink(props) {
  return (
    <Link
      {...props}
      className="outline-none after:absolute after:inset-0 after:rounded-small focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-primary-600"
    />
  );
}

// link: where the details of the piece are. Without one, the title is just text.
// inCatalog: the card is on the catalog page, so the details open over the page it is on.
// The button and the links under it sit above the link that covers the card. A sold piece says so there instead.
export default function ProductCard({ id, name, price, description, photo, photoAlt, sold, link, inCatalog = false }) {
  const { buttonProps, message } = useAddToCart({ id, name });

  return (
    <Card
      title={link ? <DetailsLink to={link} state={inCatalog ? OPEN_IN_PLACE : undefined}>{name}</DetailsLink> : name}
      className="relative transition-colors duration-200 ease-out desktop-hover:hover:border-primary-700"
      media={<PiecePhoto src={photo} alt={photoAlt} className="size-full text-display" />}
    >
      {description && <p className="text-body text-black min-[112.5rem]:text-body-lg">{description}</p>}
      <p className="text-body-lg text-primary-950">{formatCurrency(price)}</p>
      {sold ? (
        <p className="mt-auto pt-2 text-body-sm text-primary-700 min-[112.5rem]:text-body">Sold</p>
      ) : (
        <div className="relative z-10 mt-auto flex flex-col gap-3 pt-2">
          <Button className="w-full" {...buttonProps} />
          <AddedToCart message={message} canKeepShopping={!inCatalog} className="justify-center" />
        </div>
      )}
    </Card>
  );
}
