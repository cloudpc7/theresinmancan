import ProductCard from '../../../components/ProductCard.jsx';
import { FEATURED_IDS } from '../../../constants/products.js';
import { useInventory } from '../../../hooks/useInventory.js';
import { getCatalogLink, pickProducts } from '../../../utils/inventory.js';

// The cards fill the width between the page margins, so they line up with the navigation on any desktop.
// From 1800px (112.5rem) wide, the gaps and text grow with them.
export default function HomeFeatured() {
  const { products, catalogs } = useInventory();
  const featured = pickProducts(products, FEATURED_IDS).filter(({ photo }) => photo);

  return (
    <section
      aria-labelledby="featured-title"
      className="flex flex-col items-center gap-6 bg-neutral-background px-5 py-12 lg:gap-10 lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:py-20"
    >
      <h2 id="featured-title" className="text-center font-display text-h2 text-primary-950 min-[112.5rem]:text-h1">
        Beauty, wonder and illumination
      </h2>
      <ul className="grid w-full gap-6 md:grid-cols-3 lg:gap-8 min-[112.5rem]:gap-12 min-[150rem]:gap-16">
        {featured.map((product) => (
          <li key={product.id} className="grid">
            <ProductCard {...product} link={getCatalogLink(catalogs, product.id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
