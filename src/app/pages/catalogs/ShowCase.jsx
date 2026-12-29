import { useState } from 'react';
import CatalogCard from './CatalogCard.jsx';
import CatalogWindow from './CatalogWindow.jsx';
import Button from '../../../components/Button.jsx';
import Combobox from '../../../components/Combobox.jsx';
import EmptyNote from '../../../components/EmptyNote.jsx';
import Filter from '../../../components/Filter.jsx';
import { ALL_GROUPS, CATALOG_GROUPS } from '../../../constants/catalogs.js';
import { useInventory } from '../../../hooks/useInventory.js';
import { searchItems } from '../../../utils/searchItems.js';

// The hero's button goes to this section's id.
// The sides grow on very wide screens, so a card's text is never far from its photo.
// The search and the filter replace each other, so only one of them decides what is shown.
// openId: the collection whose panel is open from the start. openPieceId: the piece it shows, if any.
export default function CatalogShowCase({ openId, openPieceId = null }) {
  const { catalogs } = useInventory();
  const [group, setGroup] = useState(ALL_GROUPS);
  const [search, setSearch] = useState('');
  // The last catalog stays here after its panel closes, so the panel isn't blank while it slides out.
  const [catalogId, setCatalogId] = useState(openId);
  const [pieceId, setPieceId] = useState(openPieceId);
  const [isOpen, setIsOpen] = useState(openId !== null);
  const catalog = catalogs.find(({ id }) => id === catalogId);

  const isSearching = search.trim() !== '';
  const shown = isSearching
    ? searchItems(catalogs, search, ['name', 'description'])
    : catalogs.filter((item) => group === ALL_GROUPS || item.group === group);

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
  const openCatalog = ({ id }) => {
    setCatalogId(id);
    setPieceId(null);
    setIsOpen(true);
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
        {`${shown.length} ${shown.length === 1 ? 'collection' : 'collections'} shown`}
      </p>

      {/* From 2xl there are two in a row, so one collection never fills the screen. */}
      {shown.length > 0 ? (
        <ul aria-label="Collections" className="flex flex-col gap-8 lg:gap-12 2xl:grid 2xl:grid-cols-2 2xl:gap-x-10 2xl:gap-y-6">
          {shown.map((item, index) => (
            <li key={item.id}>
              <CatalogCard catalog={item} photoOnRight={index % 2 === 1} onOpen={() => openCatalog(item)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyNote title={`No catalogs match “${search.trim()}”`} className="py-16">
          <Button onClick={showAll}>Show all catalogs</Button>
        </EmptyNote>
      )}

      {catalog && (
        <CatalogWindow
          catalog={catalog}
          pieceId={pieceId}
          onSelect={setPieceId}
          open={isOpen}
          onClose={() => setIsOpen(false)}
        />
      )}
    </section>
  );
}
