import { createRoot, hydrateRoot } from 'react-dom/client';
import { getPage } from '../constants/pages.js';

// Starts the app in the page that "npm run build" wrote out, and keeps what is already on screen.
// It starts afresh while developing, when there is no such page, and when the hosting answers with another page's HTML.
export function mountApp(element, app, options) {
  const pathname = window.location.pathname.replace(import.meta.env.BASE_URL ?? '/', '/');
  if (element.dataset.page === getPage(pathname).path) return hydrateRoot(element, app, options);

  document.querySelectorAll('[data-prerendered]').forEach((tag) => tag.remove());
  const root = createRoot(element, options);
  root.render(app);
  return root;
}
