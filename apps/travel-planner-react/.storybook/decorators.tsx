/**
 * Globale Decorators – stellen jeder Story Store und Router bereit.
 *
 * @remarks
 * Steuerung je Story über `parameters`:
 * - `route`: Startpfad des Routers, z. B. `'/login'` (Standard `'/'`)
 * - `preloadedState`: Startzustand des Stores, z. B. für angemeldete Benutzer
 *
 * Stories legen keinen eigenen `MemoryRouter` an: React Router erlaubt keinen
 * Router innerhalb eines anderen.
 *
 * @chapter storybook-react setup/preview
 * @chapter storybook-react mocks/msw
 */

/* Imports */
import type { Decorator } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { configureStore } from '@reduxjs/toolkit';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';

import { rootReducer, type RootState } from '../src/app/store';

/* Components */

/** Eigener Store je Story, damit geladene Daten nicht in die nächste Story wandern. */
function StoreProvider({
  children,
  preloadedState,
}: {
  children: ReactNode;
  /** Startzustand, z. B. für Zustände, die sich über die API nicht dauerhaft zeigen lassen. */
  preloadedState?: Partial<RootState>;
}) {
  const [store] = useState(() =>
    configureStore({ reducer: rootReducer, preloadedState }),
  );
  return <Provider store={store}>{children}</Provider>;
}

/* Decorators */

/** Legt Store und Router um die Story. */
export const withAppProviders: Decorator = (Story, { parameters }) => (
  <StoreProvider
    preloadedState={parameters.preloadedState as Partial<RootState> | undefined}
  >
    <MemoryRouter initialEntries={[(parameters.route as string | undefined) ?? '/']}>
      <Story />
    </MemoryRouter>
  </StoreProvider>
);
