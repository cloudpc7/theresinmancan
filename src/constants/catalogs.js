export const ALL_GROUPS = 'all';
export const AVAILABLE_NOW = 'available';

// The filter buttons, in display order. Each collection's group is one of these values.
// "Available now" shows pieces instead: every one that is for sale.
export const CATALOG_GROUPS = [
  { value: ALL_GROUPS, label: 'All catalogs' },
  { value: AVAILABLE_NOW, label: 'Available now' },
  { value: 'garden', label: 'Garden and wildlife' },
  { value: 'pyramids', label: 'Pyramids' },
  { value: 'ocean', label: 'Ocean' },
  { value: 'marble', label: 'Marble' },
];
