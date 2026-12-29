import NewTabLink from './NewTabLink.jsx';

// A link to one of the CONTACT_LINKS.
export default function ContactLink({ opensNewTab, ...props }) {
  return opensNewTab ? <NewTabLink {...props} /> : <a {...props} />;
}
