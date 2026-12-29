export const MATCH = { EQUALS: 'equals', INCLUDES: 'includes', RANGE: 'range' };
const SEARCH_KEY = 'search';

const isEmpty = (value) =>
  value === undefined || value === null || value === '' ||
  (Array.isArray(value) && value.length === 0);

const matchers = {
  [MATCH.EQUALS]: (itemValue, filterValue) => itemValue === filterValue,
  // item value is one of the selected options
  [MATCH.INCLUDES]: (itemValue, filterValue) => filterValue.includes(itemValue),
  [MATCH.RANGE]: (itemValue, { min, max }) =>
    (min === undefined || itemValue >= min) && (max === undefined || itemValue <= max),
};

// config: { searchFields: ['name', 'email'], fields: { status: MATCH.EQUALS, price: MATCH.RANGE } }
export function applyFilters(items, filters, config) {
  const { searchFields = [], fields = {} } = config;
  const query = (filters[SEARCH_KEY] ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (query && !searchFields.some((f) => String(item[f] ?? '').toLowerCase().includes(query))) {
      return false;
    }
    return Object.entries(fields).every(([key, match]) => {
      const filterValue = filters[key];
      return isEmpty(filterValue) || matchers[match](item[key], filterValue);
    });
  });
}