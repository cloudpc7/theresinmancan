import { faInstagram } from '@fortawesome/free-brands-svg-icons';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';

export const EMAIL = 'theresinmancan@gmail.com';

// Ways to reach the maker, in display order.
export const CONTACT_LINKS = [
  {
    label: 'Instagram',
    value: '@theresinmancan',
    href: 'https://www.instagram.com/theresinmancan',
    icon: faInstagram,
    opensNewTab: true,
  },
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}`, icon: faEnvelope },
];
