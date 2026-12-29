import { applyFilters, MATCH } from '../utils/applyFilters.js';
import { getSlideOffset, getSwipeStep, wrapIndex } from '../utils/carousel.js';
import { getCatalogStatus, sortAvailableFirst } from '../utils/catalogs.js';
import { classNames } from '../utils/classNames.js';
import { getOrderLink } from '../utils/contact.js';
import { formatCurrency, formatCurrencyWithCents } from '../utils/FormatCurrency.js';
import { formatDate } from '../utils/FormatDate.js';
import { searchItems } from '../utils/searchItems.js';
import { toQueryParams } from '../utils/toQueryParams.js';
import { validateWithSchema } from '../validation/validate.js';

const ORDERS = [
  { id: 1, name: 'José Núñez', status: 'paid', price: 65 },
  { id: 2, name: 'Ann Lee', status: 'open', price: 100 },
  { id: 3, name: 'Joseph Kim', status: 'paid', price: 0 },
];
const ids = (items) => items.map(({ id }) => id);

test('classNames joins the classes that apply', () => {
  expect(classNames('a', false, undefined, '', 'b')).toBe('a b');
});

test.each([
  [95, '$95'],
  [0, '$0'],
  [1250, '$1,250'],
  [19.5, '$19.50'],
])('formatCurrency writes %s as %s', (amount, expected) => {
  expect(formatCurrency(amount)).toBe(expected);
});

test.each([
  ['nothing listed', [], 'No pieces listed yet'],
  ['only pieces for sale', [{}, {}], '2 available'],
  ['pieces for sale and sold ones', [{}, { sold: true }, {}], '3 pieces, 2 available'],
  ['only sold pieces', [{ sold: true }], 'Sold out'],
])('getCatalogStatus for %s', (_, pieces, expected) => {
  expect(getCatalogStatus(pieces)).toBe(expected);
});

test('formatCurrencyWithCents always writes the cents', () => {
  expect([95, 0, 19.5].map(formatCurrencyWithCents)).toEqual(['$95.00', '$0.00', '$19.50']);
});

test('formatDate writes a date the American way', () => {
  expect(formatDate('2026-12-28T12:00:00.000Z')).toBe('Dec 28, 2026');
});

test('getOrderLink writes one piece per line', () => {
  expect(decodeURIComponent(getOrderLink(['A turtle', 'An elephant']))).toContain('I would like to order:\r\nA turtle\r\nAn elephant\r\n');
});

test('sortAvailableFirst moves sold pieces to the end and keeps the order otherwise', () => {
  const pieces = [{ id: 1, sold: true }, { id: 2 }, { id: 3, sold: true }, { id: 4 }];
  expect(ids(sortAvailableFirst(pieces))).toEqual([2, 4, 1, 3]);
});

describe('searchItems', () => {
  test.each([
    ['ignores case', 'JOSE', [1, 3]],
    ['ignores accents inside a word', 'nunez', [1]],
    ['needs every word to match', 'jose kim', [3]],
    ['matches the start of words only', 'unez', []],
    ['returns everything for a blank search', '  ', [1, 2, 3]],
    ['ignores punctuation', 'ann-lee!', [2]],
  ])('%s', (_, query, expected) => {
    expect(ids(searchItems(ORDERS, query, ['name']))).toEqual(expected);
  });

  test('looks in every given field', () => {
    expect(ids(searchItems(ORDERS, 'ann open', ['name', 'status']))).toEqual([2]);
  });
});

describe('applyFilters', () => {
  const config = {
    searchFields: ['name'],
    fields: { status: MATCH.EQUALS, id: MATCH.INCLUDES, price: MATCH.RANGE },
  };

  test.each([
    ['no filters', {}, [1, 2, 3]],
    ['blank filters', { search: ' ', status: '', id: [] }, [1, 2, 3]],
    ['an exact value', { status: 'paid' }, [1, 3]],
    ['a list of values', { id: [2, 3] }, [2, 3]],
    ['a minimum, including the limit', { price: { min: 65 } }, [1, 2]],
    ['a maximum of zero', { price: { max: 0 } }, [3]],
    ['a search', { search: 'ann' }, [2]],
    ['a search and a filter together', { search: 'j', status: 'open' }, []],
  ])('filters by %s', (_, filters, expected) => {
    expect(ids(applyFilters(ORDERS, filters, config))).toEqual(expected);
  });
});

describe('toQueryParams', () => {
  test('flattens lists, ranges, sorting and paging', () => {
    expect(
      toQueryParams({
        filters: { status: 'paid', tags: ['a', 'b'], price: { min: 0, max: 99 } },
        sort: { key: 'date', direction: 'desc' },
        cursor: 'abc',
        limit: 20,
      }),
    ).toEqual({
      status: 'paid', tags: 'a,b', priceMin: 0, priceMax: 99, sort: 'date', direction: 'desc', cursor: 'abc', limit: 20,
    });
  });

  test('leaves out blank values', () => {
    expect(toQueryParams({ filters: { status: '', tags: [], price: { min: '' }, name: null } })).toEqual({});
    expect(toQueryParams()).toEqual({});
  });
});

describe('validateWithSchema', () => {
  const schemaReturning = (result) => ({ safeParse: () => result });

  test('returns the parsed values', () => {
    const schema = schemaReturning({ success: true, data: { age: 7 } });
    expect(validateWithSchema(schema, { age: '7' })).toEqual({ values: { age: 7 } });
  });

  test('returns the first message for each field', () => {
    const issues = [
      { path: ['email'], message: 'Enter your email' },
      { path: ['email'], message: 'Enter a valid email' },
      { path: ['name'], message: 'Enter your name' },
      { path: [], message: 'Not about one field' },
    ];
    const schema = schemaReturning({ success: false, error: { issues } });
    expect(validateWithSchema(schema, {})).toEqual({
      errors: { email: 'Enter your email', name: 'Enter your name' },
    });
  });
});

describe('carousel', () => {
  test('wrapIndex goes from the last item to the first, and back', () => {
    expect([-1, 0, 2, 3].map((index) => wrapIndex(index, 3))).toEqual([2, 0, 2, 0]);
  });

  test('getSlideOffset puts the item before on the left and the one after on the right', () => {
    const offsets = (current) => [0, 1, 2].map((index) => getSlideOffset(index, current, 3));
    expect(offsets(0)).toEqual([0, 1, -1]);
    expect(offsets(1)).toEqual([-1, 0, 1]);
    expect(offsets(2)).toEqual([1, -1, 0]);
  });

  test('getSwipeStep reads a sideways swipe and ignores the rest', () => {
    const start = { clientX: 200, clientY: 200 };
    const stepTo = (clientX, clientY) => getSwipeStep(start, { clientX, clientY });
    expect(stepTo(120, 210)).toBe(1);
    expect(stepTo(280, 190)).toBe(-1);
    expect(stepTo(180, 200)).toBe(0);
    expect(stepTo(120, 400)).toBe(0);
    expect(getSwipeStep(null, start)).toBe(0);
  });
});
