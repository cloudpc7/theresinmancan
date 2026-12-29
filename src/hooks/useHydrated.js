import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// "npm run build" writes the pages out as HTML, and the page has to start out exactly like that in the browser.
// This is false then, and true right after. Use it for anything the build can't know, such as today's date.
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
