import ContactLink from './ContactLink.jsx';
import FontAwesomeIcon from './FontAwesomeIcon.jsx';
import { CONTACT_LINKS, EMAIL } from '../constants/contact.js';
import { classNames } from '../utils/classNames.js';

// The ways to reach the maker, as a list of cards. emailHref: a mailto: link to use when the email should start with
// a subject and questions. From 1800px (112.5rem) wide, the cards grow.
export default function ContactList({ emailHref, className, ...props }) {
  return (
    <ul {...props} className={classNames('flex flex-col gap-4 min-[112.5rem]:text-body-lg', className)}>
      {CONTACT_LINKS.map(({ label, value, icon, href, ...link }) => (
        <li key={href}>
          <ContactLink
            {...link}
            href={(value === EMAIL && emailHref) || href}
            className="group flex min-h-20 items-center gap-4 rounded-small border-2 border-coral-600 bg-white px-4 transition-colors duration-200 ease-[ease-out] hover:border-primary-950 hover:bg-primary-950 hover:text-neutral-background focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary-600 min-[112.5rem]:min-h-24"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-coral-100 text-2xl text-coral-600 transition-colors duration-200 ease-[ease-out] group-hover:bg-coral-400 group-hover:text-primary-950">
              <FontAwesomeIcon icon={icon} widthAuto />
            </span>
            <span className="min-w-0 wrap-anywhere">
              <span className="block font-semibold">{label}</span>{' '}
              <span className="mt-0.5 block">{value}</span>
            </span>
          </ContactLink>
        </li>
      ))}
    </ul>
  );
}
