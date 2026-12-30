import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

// The browser scrolls by itself for plain links, but not for the router's, so this does it for every link that is followed.
// Links such as /#contact go to the element with that id, which needs tabIndex={-1}. Other links go to the top of the page.
// It glides to a section of the page you are already on, unless animations are turned off on the computer.
// The keyboard focus moves along, so the next Tab continues from there.
// Opening and closing the panel over the catalog changes the address too, but the page behind it stays as it is.
export function useNavigationScroll(mainId) {
  const { hash, key, pathname, state } = useLocation();
  const isInPlace = Boolean(state?.inPlace);
  const navigationType = useNavigationType();
  const lastPathname = useRef(null);

  useEffect(() => {
    const isSamePage = navigationType !== 'POP' && lastPathname.current === pathname;
    lastPathname.current = pathname;
    if (isInPlace) return;
    const section = hash && document.getElementById(hash.slice(1));
    if (section) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ behavior: isSamePage && !reducedMotion ? 'smooth' : 'auto' });
      section.focus({ preventScroll: true });
      return;
    }
    // POP is opening the site, Back or Forward. The browser restores the position for those.
    if (navigationType === 'POP') return;
    window.scrollTo(0, 0);
    document.getElementById(mainId)?.focus({ preventScroll: true });
  }, [hash, key, pathname, isInPlace, navigationType, mainId]);
}
