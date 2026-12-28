/**
 * Test-Hilfen – rendert Komponenten mit Store und Router für die React Testing Library.
 *
 * @remarks
 * Seiten und Formulare brauchen den Redux-Store (Thunks, Selektoren) und einen
 * Router (Links, `useNavigate`). `renderWithProviders` stellt beides bereit,
 * mit eigenem Store je Test, damit Tests sich nicht gegenseitig beeinflussen.
 */

/* Imports */
import type { ReactElement } from 'react';

import { configureStore } from '@reduxjs/toolkit';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';

import { rootReducer } from '@/app/store';

/* Interfaces / Types */
interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Start-URL des Routers, z. B. `/login`. */
  route?: string;
}

interface RenderWithProvidersResult extends RenderResult {
  /** Eigener Redux-Store des Tests. */
  store: ReturnType<typeof createTestStore>;
  /** Instanz von user-event für Eingaben und Klicks. */
  user: UserEvent;
}

/* Functions */
/** Erstellt einen neuen Store, damit sich Tests nicht gegenseitig beeinflussen. */
function createTestStore() {
  return configureStore({ reducer: rootReducer });
}

/**
 * Rendert ein Element mit eigenem Store und `MemoryRouter`.
 *
 * @param ui - Zu testendes Element
 * @param options - Start-URL und weitere Optionen für `render`
 * @returns Ergebnis von `render`, dazu `store` und eine `user`-Instanz von user-event
 */
export function renderWithProviders(
  ui: ReactElement,
  { route = '/', ...options }: RenderWithProvidersOptions = {},
): RenderWithProvidersResult {
  const store = configureStore({ reducer: rootReducer });

  return {
    store,
    user: userEvent.setup(),
    ...render(ui, {
      wrapper: ({ children }) => (
        <Provider store={store}>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </Provider>
      ),
      ...options,
    }),
  };
}
