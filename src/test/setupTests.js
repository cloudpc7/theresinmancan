import { TextDecoder, TextEncoder } from 'node:util';
import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

// jsdom does not provide these. React Router needs the first two.
Object.assign(globalThis, { TextDecoder, TextEncoder });
// No test may reach the network. One that needs a response replaces this with its own.
globalThis.fetch = jest.fn(() => Promise.reject(new Error('Tests must not use the network.')));
// Reports "reduce motion", so animations finish at once.
globalThis.matchMedia = (query) => ({
  matches: query.includes('prefers-reduced-motion'),
  addEventListener: () => {},
  removeEventListener: () => {},
});
// Requests need a full address outside a browser.
process.env.VITE_API_BASE_URL = 'http://localhost/api';

// jsdom does not implement the native <dialog> methods that Dialog uses. Like in browsers, closing returns the focus.
// Tests that run without a browser page (api.test.js) have no dialogs.
if (globalThis.HTMLDialogElement) {
  HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.returnFocusTo = document.activeElement;
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close ??= function close() {
    this.removeAttribute('open');
    this.returnFocusTo?.focus();
    this.dispatchEvent(new Event('close'));
  };
}
