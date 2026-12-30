import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import FontAwesomeIcon from './FontAwesomeIcon.jsx';
import Input from './Input.jsx';
import { useSearchProductsQuery } from '../store/api/productsApi.js';
import { selectProductSearch, setProductSearch } from '../store/slices/productSearchSlice.js';
import { useSearchQuery } from '../hooks/useSearchQuery.js';

function getStatus({ active, isFetching, isError, count }) {
  if (!active) return '';
  if (isFetching) return 'Searching…';
  if (isError) return 'Product search is unavailable right now.';
  if (count === 0) return 'No sculptures found.';
  return `${count} ${count === 1 ? 'result' : 'results'}`;
}

// onClose: shows a close button on wider screens, where the field opens over the navigation.
export default function ProductSearch({ inputRef, onClose }) {
  const dispatch = useDispatch();
  const value = useSelector(selectProductSearch);
  const { items, isFetching, isError, active } = useSearchQuery(selectProductSearch, useSearchProductsQuery);

  return (
    <div role="search" className="relative font-body text-body text-primary-950">
      <div className="flex h-11 items-center gap-2.5 overflow-hidden rounded-button border-2 border-primary-700 bg-white pr-2.5 pl-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary-600 md:shadow-search">
        <FontAwesomeIcon icon={faMagnifyingGlass} widthAuto className="shrink-0 text-primary-700" />
        <Input
          ref={inputRef}
          label="Search sculptures"
          type="search"
          placeholder="Search sculptures"
          value={value}
          onChange={(e) => dispatch(setProductSearch(e.target.value))}
          className="min-w-0 flex-1 [&_input]:w-full [&_input]:outline-none [&_input]:placeholder:text-primary-950/70 [&_input::-webkit-search-cancel-button]:hidden [&_label]:sr-only"
        />
        {onClose && (
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="hidden size-7 shrink-0 place-items-center rounded-field text-sm text-primary-700 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-600 md:grid"
          >
            <FontAwesomeIcon icon={faXmark} widthAuto />
          </button>
        )}
      </div>
      <div
        className={
          active
            ? 'absolute inset-x-0 top-full z-10 mt-2 rounded-small border border-primary-200 bg-white p-2 shadow-dropdown'
            : 'sr-only'
        }
      >
        <p role="status" aria-live="polite" className={items.length > 0 ? 'sr-only' : 'px-2.5 py-2'}>
          {getStatus({ active, isFetching, isError, count: items.length })}
        </p>
        {items.length > 0 && (
          <ul aria-label="Search results" className="flex max-h-80 flex-col gap-0.5 overflow-y-auto">
            {items.map(({ id, name, sold, link }) => (
              <li key={id}>
                <Link
                  to={link}
                  className="block rounded-field px-2.5 py-2 hover:bg-primary-50 focus-visible:bg-primary-50 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-600"
                >
                  {name}
                  {sold && <span className="text-body-sm text-primary-700"> Sold</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
