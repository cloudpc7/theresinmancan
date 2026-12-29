import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { setupStore } from '../store/store.js';

const DEFAULT_ROUTE = '/';

export function renderWithProviders(ui, { preloadedState, route = DEFAULT_ROUTE, ...options } = {}) {
  const store = setupStore(preloadedState);
  const user = userEvent.setup();
  // A wrapper, so that rerender() keeps the same store and router around the component.
  const Providers = ({ children }) => (
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </Provider>
  );
  const utils = render(ui, { wrapper: Providers, ...options });
  return { store, user, ...utils };
}

// One-line accessibility check: await expectNoA11yViolations(container)
export async function expectNoA11yViolations(container) {
  expect(await axe(container)).toHaveNoViolations();
}

export * from '@testing-library/react'; // render, screen, within, waitFor, fireEvent...
export { userEvent, axe };

export default renderWithProviders;