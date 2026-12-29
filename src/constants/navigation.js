import {
  faCartShopping,
  faEnvelope,
  faHouse,
  faTableCellsLarge,
} from '@fortawesome/free-solid-svg-icons';

export const CATALOG_LINK = { to: '/catalogs', label: 'Catalog', icon: faTableCellsLarge };

export const PAGE_LINKS = [
  { to: '/', label: 'Home', icon: faHouse },
  CATALOG_LINK,
  { to: '/#contact', label: 'Contact', icon: faEnvelope },
];

export const CART_LINK = { to: '/cart', label: 'Cart', icon: faCartShopping };
