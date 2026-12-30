// src/components/Navigation.jsx
import { useEffect, useId, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useLocation } from 'react-router';
import { animated, useReducedMotion, useSpring } from '@react-spring/web';
import { faBars, faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import CountBadge from './CountBadge.jsx';
import FontAwesomeIcon from './FontAwesomeIcon.jsx';
import ProductSearch from './Search.jsx';
import logo from '../assets/originals/logo.jpg';
import { CART_LINK, PAGE_LINKS } from '../constants/navigation.js';
import { useCartPieces } from '../hooks/useCartPieces.js';
import { closePanel, selectOpenPanel, togglePanel } from '../store/slices/navigationSlice.js';
import { classNames } from '../utils/classNames.js';
import { IconLabel } from '../utils/IconLabel.jsx';
import { closeAndRefocus, getCartLabel, getLinkProps, getToggleProps, onEscape, onFocusLeave } from '../utils/navigation.js';

// links: count is a number to show on the icon, and name is what screen readers say when it isn't just the label.
function NavList({ links, className }) {
  return (
    <ul className={classNames('flex flex-col md:flex-row', className)}>
      {links.map(({ to, label, icon, count, name }) => (
        <li key={to}>
          <NavLink
            {...getLinkProps(to)}
            aria-label={name}
            className="group flex h-16 items-center gap-4 border-b border-neutral-border transition-colors hover:text-primary-950 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary-600 md:h-auto md:gap-2 md:border-0"
          >
            <IconLabel icon={icon} label={label} count={count} />
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

// Rendered once, by the layout in App.jsx, so it stays on every page.
export default function Navigation({ className }) {
  const dispatch = useDispatch();
  const { key: locationKey } = useLocation();
  const openPanel = useSelector(selectOpenPanel);
  const cartCount = useCartPieces().length;
  const cartName = getCartLabel(CART_LINK.label, cartCount);
  const menuOpen = openPanel === 'menu';
  const searchOpen = openPanel === 'search';
  const id = useId();
  const searchInputRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const close = () => dispatch(closePanel());

  const { slide } = useSpring({
    slide: searchOpen ? 1 : 0,
    immediate: Boolean(reducedMotion),
    config: { tension: 260, friction: 30, clamp: true },
  });

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // The phone menu covers the page, so the page behind it must not scroll.
  useEffect(() => {
    document.documentElement.classList.toggle('max-md:overflow-hidden', menuOpen);
  }, [menuOpen]);

  // Following any link, or going back, closes the menu and search.
  useEffect(() => {
    dispatch(closePanel());
  }, [dispatch, locationKey]);

  return (
    <header
      className={classNames(
        'relative z-10 flex h-16 items-center justify-between bg-neutral-background pl-4 pr-2 font-body text-primary-700 md:px-5 lg:h-28 lg:px-[max(8.333vw,(100vw-133rem)/2)]',
        menuOpen && 'max-md:sticky max-md:top-0',
        className,
      )}
      onKeyDown={onEscape(closeAndRefocus(close))}
      onBlur={onFocusLeave(close)}
    >
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-20 focus:rounded-button focus:bg-primary-800 focus:px-4 focus:py-2 focus:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        href="#main-content"
      >
        Skip to main content
      </a>

      {/* The image has empty space beside its letters. From lg the margin puts the letters, not that space, on the page's left edge. */}
      <Link to="/" className="relative h-11 w-28 shrink-0 overflow-hidden focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary-600 lg:-ml-3.25 lg:h-18 lg:w-46">
        <img
          src={logo}
          alt="The Resin Man Can, home"
          className="absolute top-[-25.76%] left-[-28.13%] h-[151.52%] w-[156.25%] max-w-none"
        />
      </Link>

      {/* Phones only. These come before the menu, so Tab goes from the Menu button into the menu. */}
      <div className="flex items-center gap-1 text-xl md:hidden">
        {!menuOpen && (
          <Link
            to={CART_LINK.to}
            aria-label={cartName}
            className="grid size-11 place-items-center rounded-small text-base focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-600"
          >
            <span className="relative">
              <FontAwesomeIcon icon={CART_LINK.icon} widthAuto />
              <CountBadge count={cartCount} />
            </span>
          </Link>
        )}
        <button
          {...getToggleProps({
            isOpen: menuOpen,
            panelId: `${id}-menu`,
            onToggle: () => dispatch(togglePanel('menu')),
          })}
          aria-label="Menu"
          className="grid size-11 place-items-center rounded-small focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary-600"
        >
          <FontAwesomeIcon icon={menuOpen ? faXmark : faBars} widthAuto />
        </button>
      </div>

      {/* Phones: a full-screen menu. Wider screens: "contents" lets both groups sit in the header row. */}
      <nav
        id={`${id}-menu`}
        aria-label="Main"
        className={classNames(
          'fixed inset-x-0 top-16 bottom-0 flex-col overflow-y-auto bg-neutral-background px-5 pt-3 md:contents',
          menuOpen ? 'flex' : 'hidden',
        )}
      >
        <NavList links={PAGE_LINKS} className="md:gap-5 lg:gap-10" />

        <div className="contents md:flex md:gap-4 lg:gap-6">
          <div className="relative order-first mb-4 md:order-none md:mb-0">
            <button
              {...getToggleProps({
                isOpen: searchOpen,
                panelId: `${id}-search`,
                onToggle: () => dispatch(togglePanel('search')),
              })}
              tabIndex={searchOpen ? -1 : undefined}
              className="group hidden items-center gap-2 transition-colors hover:text-primary-950 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary-600 md:flex"
            >
              <IconLabel icon={faMagnifyingGlass} label="Search" />
            </button>
            <animated.div
              id={`${id}-search`}
              style={{ '--slide': slide }}
              className={classNames(
                'md:absolute md:top-1/2 md:right-0 md:w-[calc(18.75rem*var(--slide))] md:-translate-y-1/2 md:opacity-(--slide)',
                !searchOpen && 'md:invisible md:transition-[visibility] md:duration-300',
              )}
            >
              <ProductSearch inputRef={searchInputRef} onClose={closeAndRefocus(close)} />
            </animated.div>
          </div>

          <NavList links={[{ ...CART_LINK, count: cartCount, name: cartName }]} />
        </div>
      </nav>
    </header>
  );
}
