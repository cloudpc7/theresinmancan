const isBlank = (value) => value === undefined || value === null || value === '';
const LIST_SEPARATOR = ',';
const RANGE_MIN_SUFFIX = 'Min';
const RANGE_MAX_SUFFIX = 'Max';

// filters: { status: 'paid', tags: ['a','b'], price: { min: 10, max: 99 } }
// returns: { status: 'paid', tags: 'a,b', priceMin: 10, priceMax: 99, sort, direction, cursor, limit }
export function toQueryParams({ filters = {}, sort, cursor, limit } = {}) {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (isBlank(value)) return;
    if (Array.isArray(value)) {
      if (value.length) params[key] = value.join(LIST_SEPARATOR);
      return;
    }
    if (typeof value === 'object') {
      if (!isBlank(value.min)) params[`${key}${RANGE_MIN_SUFFIX}`] = value.min;
      if (!isBlank(value.max)) params[`${key}${RANGE_MAX_SUFFIX}`] = value.max;
      return;
    }
    params[key] = value;
  });
  if (sort) {
    params.sort = sort.key;
    params.direction = sort.direction;
  }
  if (cursor) params.cursor = cursor;
  if (limit) params.limit = limit;
  return params;
}