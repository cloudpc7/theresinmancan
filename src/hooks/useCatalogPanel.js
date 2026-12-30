import { useEffect, useRef } from 'react';
import { useLocation, useMatch, useNavigate } from 'react-router';
import { PAGES } from '../constants/pages.js';
import { getCatalogPath } from '../utils/catalogs.js';

// What each step in the browser's history remembers about the panel.
// inPlace: the page behind it stays where it was scrolled, see useNavigationScroll.
// steps: how many times Back leads to the page without a panel. A link from another page or site has none.
const inPlace = (steps) => ({ inPlace: true, steps });

// For a link on the catalog page that opens a panel over it.
export const OPEN_IN_PLACE = inPlace(1);

// The panel over the catalog. What it shows is in the address, so it can be shared, and Back closes it:
// /catalogs/<collection> lists the pieces of a collection, and /catalogs/<collection>/<piece> shows the details of one.
export function useCatalogPanel() {
  const navigate = useNavigate();
  const { key, state } = useLocation();
  const { collectionId, pieceId } = useMatch(PAGES.catalog.pattern)?.params ?? {};
  const steps = state?.steps;

  // Going back takes the browser a moment. A second click in that time must not go back twice.
  const isGoingBack = useRef(false);
  useEffect(() => {
    isGoingBack.current = false;
  }, [key]);
  const goBack = (count) => {
    if (isGoingBack.current) return;
    isGoingBack.current = true;
    navigate(-count);
  };

  const openCollection = (id) => navigate(getCatalogPath(id), { state: OPEN_IN_PLACE });

  // Behind a panel that a link opened there is another page. This puts the catalog and the list there instead.
  const openListOverCatalog = () => {
    navigate(getCatalogPath(), { replace: true, state: inPlace() });
    openCollection(collectionId);
  };

  const openPiece = (id) => {
    if (!steps) openListOverCatalog();
    navigate(getCatalogPath(collectionId, id), { state: inPlace(2) });
  };

  // From the details to the list of their collection.
  const showList = () => {
    if (!steps) openListOverCatalog();
    else if (steps === 1) navigate(getCatalogPath(collectionId), { replace: true, state: OPEN_IN_PLACE });
    else goBack(1);
  };

  // The panel also reports that it is closed after Back closed it. Then there is nothing left to do.
  const close = () => {
    if (!collectionId) return;
    if (steps) goBack(steps);
    else navigate(getCatalogPath(), { replace: true, state: inPlace() });
  };

  return { collectionId, pieceId, openCollection, openPiece, showList, close };
}
