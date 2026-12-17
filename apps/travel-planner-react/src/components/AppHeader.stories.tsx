/**
 * AppHeader-Stories – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @workshop storybook-react
 * @chapter storybook-react args/parameter
 * @chapter storybook-react formulare/tastatur
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { expect } from 'storybook/test';

import type { AuthSession } from '@/schemas/auth.schema';

import { rootReducer } from '@/app/store';
import { loginUser } from '@/features/auth';

import preview from '../../.storybook/preview';
import { AppHeader } from './AppHeader';

/* Constants */
const session: AuthSession = {
  accessToken: 'story-token',
  user: { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' },
  expiresAt: Date.now() + 60 * 60 * 1000,
};

/** Eigener Store je Story; optional mit angemeldetem Benutzer. */
function createStoryStore(loggedIn: boolean) {
  const store = configureStore({ reducer: rootReducer });
  if (loggedIn) {
    store.dispatch(
      loginUser.fulfilled(session, 'story', {
        email: session.user.email,
        password: '',
        remember: false,
      }),
    );
  }
  return store;
}

const meta = preview.meta({
  title: 'Layout/AppHeader',
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  // Links und NavLinks brauchen einen Router; „/destinations“ markiert den aktiven Link
  decorators: [
    (Story, { parameters }) => (
      <Provider store={createStoryStore(Boolean(parameters.loggedIn))}>
        <MemoryRouter initialEntries={['/destinations']}>
          <Story />
        </MemoryRouter>
      </Provider>
    ),
  ],
});

/** @summary Abgemeldet: Anmelden und Registrieren. */
export const LoggedOut = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Hauptnavigation' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Anmelden' })).toHaveAttribute('href', '/login');
    await expect(canvas.getByRole('link', { name: 'Registrieren' })).toHaveAttribute(
      'href',
      '/register',
    );
    await expect(canvas.getByRole('link', { name: 'Ziele entdecken' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});

/** @summary Angemeldet: Benutzermenü öffnen und mit Escape schließen. */
export const LoggedIn = meta.story({
  parameters: { loggedIn: true },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Konto von Ada Lovelace' });
    await expect(button).toHaveTextContent('AL');

    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Abmelden' })).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveFocus();
  },
});
