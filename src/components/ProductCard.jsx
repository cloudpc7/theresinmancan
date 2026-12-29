import AddedToCart from './AddedToCart.jsx';
import Button from './Button.jsx';
import Card from './Card.jsx';
import { useAddToCart } from '../hooks/useAddToCart.js';

// With a mouse on a wide screen, "Add to cart" fades in over the photo on hover or keyboard focus.
// Everywhere else it sits under the description, because touch screens can't hover.
// Once the piece is in the cart, the links to what comes next stay under the description on every screen.
// A sold piece says so there instead, and has no button.
export default function ProductCard({ id, name, description, photo, photoAlt, sold }) {
  const { buttonProps, message } = useAddToCart({ id, name });

  return (
    <Card
      title={name}
      className="group transition-colors duration-200 ease-out desktop-hover:hover:border-primary-700"
      media={
        <>
          <img src={photo} alt={photoAlt} width={810} height={840} loading="lazy" className="size-full object-contain" />
          {!sold && (
            <div className="absolute inset-0 hidden items-end justify-center bg-linear-to-b from-primary-950/0 from-45% to-primary-950/85 pb-6 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-has-focus-visible:opacity-100 desktop-hover:flex">
              <Button variant="onDark" {...buttonProps} />
            </div>
          )}
        </>
      }
    >
      <p className="text-body text-black min-[112.5rem]:text-body-lg">{description}</p>
      {sold ? (
        <p className="mt-auto pt-2 text-body-sm text-primary-700 min-[112.5rem]:text-body">Sold</p>
      ) : (
        <>
          <div className="mt-auto pt-2 desktop-hover:hidden">
            <Button className="w-full" {...buttonProps} />
          </div>
          <AddedToCart message={message} className="justify-center pt-1 desktop-hover:mt-auto desktop-hover:justify-start" />
        </>
      )}
    </Card>
  );
}
