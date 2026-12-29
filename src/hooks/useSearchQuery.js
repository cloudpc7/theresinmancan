import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { MIN_SEARCH_CHARS, SEARCH_DEBOUNCE_MS } from '../constants/search.js';

/**
 * Runs an RTK Query search hook against search text held in the store.
 * Waits for a pause in typing, and skips text shorter than MIN_SEARCH_CHARS.
 */
export function useSearchQuery(selectText, useQuery) {
  const text = useSelector(selectText).trim();
  const [debounced, setDebounced] = useState(text);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(text), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const active = text.length >= MIN_SEARCH_CHARS;
  const settled = text === debounced;
  // currentData (not data) so results from a previous search never show for a new one.
  const { currentData, isFetching, isError } = useQuery({ q: debounced }, { skip: !active || !settled });

  return {
    items: active && settled ? (currentData ?? []) : [],
    isFetching: active && (!settled || isFetching),
    isError: active && settled && isError,
    active,
  };
}
