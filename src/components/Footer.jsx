// src/components/Footer.jsx
import { NavLink } from 'react-router';
import ContactLink from './ContactLink.jsx';
import Divider from './Divider.jsx';
import FontAwesomeIcon from './FontAwesomeIcon.jsx';
import { CONTACT_LINKS } from '../constants/contact.js';
import { PAGE_LINKS } from '../constants/navigation.js';
import { SITE_NAME } from '../constants/pages.js';
import { useHydrated } from '../hooks/useHydrated.js';
import { classNames } from '../utils/classNames.js';
import { getLinkProps } from '../utils/navigation.js';

function ColumnTitle({ children }) {
  return <h2 className="font-display text-card text-neutral-cream min-[112.5rem]:text-h3">{children}</h2>;
}

// Pass the link component to use as "as". children: an icon before the label.
function FooterLink({ as: Link, label, children, ...props }) {
  return (
    <Link
      {...props}
      className="group flex w-fit items-center gap-3 rounded-small py-2.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-300"
    >
      {children}
      <span className="underline decoration-transparent decoration-3 underline-offset-6 transition-colors duration-150 ease-[ease-out] [text-decoration-skip-ink:none] group-hover:decoration-gold-400">
        {label}
      </span>
    </Link>
  );
}

// Rendered once, by the layout in App.jsx, so it is on every page.
// Phones: one column. From md: three columns, spread out to the edges of the dividers.
// From 1800px (112.5rem) wide, the text grows too.
// The design's fourth column, the email sign-up, is hidden for now: see Newsletter.jsx.
export default function Footer({ className }) {
  // The site may have been built last year, so the browser adds the year.
  const year = useHydrated() ? new Date().getFullYear() : null;

  return (
    <footer
      className={classNames(
        'flex flex-col gap-10 bg-primary-950 px-6 pt-14 pb-8 font-body text-body text-neutral-background md:px-10 lg:gap-14 lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:pt-22 min-[112.5rem]:text-body-lg',
        className,
      )}
    >
      <figure aria-labelledby="footer-quote-name" className="flex flex-col items-center gap-4 text-center">
        <blockquote className="font-display text-h3 text-neutral-cream lg:text-h2 min-[112.5rem]:text-h1">
          Nothing is impossible in the realm of sharing and creativity.
        </blockquote>
        <figcaption id="footer-quote-name" className="text-gold-300">
          Jose Antonio Covarrubias
        </figcaption>
      </figure>

      <Divider className="h-px bg-primary-700" />

      <div className="grid gap-8 md:grid-cols-[minmax(0,20rem)_auto_auto] md:justify-between min-[112.5rem]:grid-cols-[25rem_auto_auto]">
        <div className="flex flex-col gap-3">
          <p className="font-display text-h3 min-[112.5rem]:text-h2">{SITE_NAME}</p>
          <p>To bring love, light, healing and potential through the beauty of art.</p>
        </div>

        <nav aria-label="Footer">
          <ColumnTitle>Explore</ColumnTitle>
          <ul>
            {PAGE_LINKS.map(({ to, label }) => (
              <li key={to}>
                <FooterLink as={NavLink} {...getLinkProps(to)} label={label} />
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <ColumnTitle>Connect</ColumnTitle>
          <ul>
            {CONTACT_LINKS.map(({ label, value, icon, ...link }) => (
              <li key={link.href}>
                <FooterLink as={ContactLink} {...link} label={value}>
                  <FontAwesomeIcon icon={icon} widthAuto className="max-w-none text-[1.125rem] text-gold-400" />
                  <span className="sr-only">{`${label} `}</span>
                </FooterLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Divider className="h-px bg-primary-700" />

      <p className="text-center text-body-sm text-primary-200 min-[112.5rem]:text-body">
        © {year} {SITE_NAME}
      </p>
    </footer>
  );
}
