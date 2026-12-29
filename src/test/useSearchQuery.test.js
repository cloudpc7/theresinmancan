import { act, renderHook } from '@test-utils';
import { Provider } from 'react-redux';
import { useSearchQuery } from '../hooks/useSearchQuery.js';
import { selectProductSearch, setProductSearch } from '../store/slices/productSearchSlice.js';
import { setupStore } from '../store/store.js';

const PAUSE_MS = 300;

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

// Stands in for an RTK Query hook: it answers with the text it was asked for, or fails for "broken".
const useFakeQuery = ({ q }, { skip }) => ({
  currentData: skip ? undefined : [q],
  isFetching: false,
  isError: !skip && q === 'broken',
});

function setup() {
  const store = setupStore();
  const wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  const { result } = renderHook(() => useSearchQuery(selectProductSearch, useFakeQuery), { wrapper });
  return {
    result,
    type: (text) => act(() => store.dispatch(setProductSearch(text))),
    wait: (ms) => act(() => jest.advanceTimersByTime(ms)),
  };
}

test('waits for a pause in typing before searching', () => {
  const { result, type, wait } = setup();
  type('tur');
  wait(PAUSE_MS - 1);
  expect(result.current).toMatchObject({ active: true, isFetching: true, items: [] });
  wait(1);
  expect(result.current).toMatchObject({ isFetching: false, items: ['tur'] });
});

test('hides the previous results while a new search is waiting', () => {
  const { result, type, wait } = setup();
  type('turtle');
  wait(PAUSE_MS);
  type('elephant');
  expect(result.current.items).toEqual([]);
  wait(PAUSE_MS);
  expect(result.current.items).toEqual(['elephant']);
});

test.each(['', 't', '  t  '])('does not search for %j', (text) => {
  const { result, type, wait } = setup();
  type(text);
  wait(PAUSE_MS);
  expect(result.current).toEqual({ active: false, isFetching: false, isError: false, items: [] });
});

test('reports a failed search', () => {
  const { result, type, wait } = setup();
  type('broken');
  wait(PAUSE_MS);
  expect(result.current.isError).toBe(true);
});
