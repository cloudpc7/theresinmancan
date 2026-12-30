import { useState } from 'react';
import CatalogCard from './CatalogCard.jsx';
import CatalogWindow from './CatalogWindow.jsx';
import Button from '../../../components/Button.jsx';
import Combobox from '../../../components/Combobox.jsx';
import EmptyNote from '../../../components/EmptyNote.jsx';
import Filter from '../../../components/Filter.jsx';
import ProductCard from '../../../components/ProductCard.jsx';
import { ALL_GROUPS, AVAILABLE_NOW, CATALOG_GROUPS } from '../../../constants/catalogs.js';
import { useCatalogPanel } from '../../../hooks/useCatalogPanel.js';
import { useHydrated } from '../../../hooks/useHydrated.js';
import { useInventory } from '../../../hooks/useInventory.js';
import { getAvailable } from '../../../utils/catalogs.js';
import { getCatalogLink } from '../../../utils/inventory.js';
import { searchItems } from '../../../utils/searchItems.js';

// The hero's button goes to this section's id.
// The sides grow on very wide screens, so a card's text is never far from its photo.
// The search and the filter replace each other, so only one of them decides what is shown.
// The address says which collection or piece is open in the panel, see useCatalogPanel.
export default function CatalogShowCase() {
  const { catalogs } = useInventory();
  const [group, setGroup] = useState(ALL_GROUPS);
  const [search, setSearch] = useState('');
  const { collectionId, pieceId, openCollection, openPiece, showList, close } = useCatalogPanel();
  // The page that the build wrote out has no panel open, so the panel opens right after.
  const isOpen = useHydrated() && catalogs.some(({ id }) => id === collectionId);
  // What it showed last stays here after it closes, so the panel isn't blank while it slides out.
  const [last, setLast] = useState({});
  if (isOpen && (last.collectionId !== collectionId || last.pieceId !== pieceId)) setLast({ collectionId, pieceId });
  const panel = isOpen ? { collectionId, pieceId } : last;
  const catalog = catalogs.find(({ id }) => id === panel.collectionId);

  const isSearching = search.trim() !== '';
  const shown = isSearching
    ? searchItems(catalogs, search, ['name', 'description'])
    : catalogs.filter((item) => group === ALL_GROUPS || item.group === group);
  // Every piece for sale, once: some are in more than one collection.
  const forSale = group === AVAILABLE_NOW && getAvailable([...new Set(catalogs.flatMap(({ pieces }) => pieces))]);

  const showSearch = (text) => {
    setSearch(text);
    setGroup(ALL_GROUPS);
  };
  const showGroup = (value) => {
    setSearch('');
    setGroup(value);
  };
  // The button that runs this disappears, so the keyboard focus moves to the section.
  const showAll = (event) => {
    event.currentTarget.closest('section').focus({ preventScroll: true });
    showGroup(ALL_GROUPS);
  };

  return (
    <section
      id="collections"
      tabIndex={-1}
      aria-labelledby="collections-title"
      className="flex flex-col gap-6 bg-white px-5 py-12 font-body text-black outline-none lg:gap-10 lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:py-24"
    >
      <div className="flex flex-col gap-2">
        <h2 id="collections-title" className="font-display text-h1-mobile text-primary-950 lg:text-h1 min-[150rem]:text-display">
          Shop by collection
        </h2>
        <p className="text-body lg:text-body-lg">
          Butterflies in bloom, glowing pyramids and ocean life, each held in clear resin.
        </p>
      </div>

      {/* The search sits above the filters until there is room for both in one row. */}
      <div className="flex flex-col-reverse gap-4 xl:flex-row xl:items-center xl:justify-between">
        <Filter
          label="Filter the collections"
          options={CATALOG_GROUPS}
          value={isSearching ? null : group}
          onChange={showGroup}
        />
        <Combobox
          label="Search catalogs"
          allLabel="Show all catalogs"
          options={catalogs.map(({ name }) => name)}
          value={search}
          onChange={showSearch}
          className="xl:w-90 min-[112.5rem]:w-110"
        />
      </div>

      <p role="status" className="sr-only">
        {forSale ? `${forSale.length} ${forSale.length === 1 ? 'piece' : 'pieces'} shown` : `${shown.length} ${shown.length === 1 ? 'collection' : 'collections'} shown`}
      </p>

      {forSale && (
        <ul aria-label="Pieces for sale" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8 xl:grid-cols-4 min-[150rem]:grid-cols-5">
          {forSale.map(({ id, name, price, thumb, photoAlt }) => (
            <li key={id} className="grid">
              <ProductCard id={id} name={name} price={price} photo={thumb} photoAlt={photoAlt} link={getCatalogLink(catalogs, id)} inCatalog />
            </li>
          ))}
        </ul>
      )}

      {/* From 2xl there are two in a row, so one collection never fills the screen. */}
      {!forSale && shown.length > 0 && (
        <ul aria-label="Collections" className="flex flex-col gap-8 lg:gap-12 2xl:grid 2xl:grid-cols-2 2xl:gap-x-10 2xl:gap-y-6">
          {shown.map((item, index) => (
            <li key={item.id}>
              <CatalogCard catalog={item} photoOnRight={index % 2 === 1} onOpen={() => openCollection(item.id)} />
            </li>
          ))}
        </ul>
      )}
      {!forSale && shown.length === 0 && (
        <EmptyNote title={`No catalogs match “${search.trim()}”`} className="py-16">
          <Button onClick={showAll}>Show all catalogs</Button>
        </EmptyNote>
      )}

      {catalog && (
        <CatalogWindow
          catalog={catalog}
          pieceId={panel.pieceId}
          onSelect={openPiece}
          onBack={showList}
          open={isOpen}
          onClose={close}
        />
      )}
    </section>
  );
}
