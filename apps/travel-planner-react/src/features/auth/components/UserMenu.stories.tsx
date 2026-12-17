/**
 * UserMenu-Stories – Avatar mit Aufklappmenü für angemeldete Benutzer.
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/tastatur
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect } from 'storybook/test';

import { rootReducer } from '@/app/store';

import preview from '../../../../.storybook/preview';
import { UserMenu } from './UserMenu';

const meta = preview.meta({
  title: 'Konto/UserMenu',
  component: UserMenu,
  args: {
    user: { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' },
  },
  // Rechtsbündig mit Platz nach unten, damit das Menü sichtbar aufklappt
  decorators: [
    (Story) => (
      <Provider store={configureStore({ reducer: rootReducer })}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="*"
              element={
                <div className="flex h-72 justify-end p-4">
                  <Story />
                </div>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    ),
  ],
});

/** @summary Geschlossen: nur der Avatar mit Initialen. */
export const Closed = meta.story({
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Konto von Ada Lovelace' });
    await expect(button).toHaveTextContent('AL');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
});

/** @summary Aufgeklappt mit Name, E-Mail, Wishlist-Link und Abmelden. */
export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Konto von Ada Lovelace' }));

    await expect(canvas.getByText('ada@example.com')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Meine Wishlist' })).toHaveAttribute(
      'href',
      '/wishlist',
    );
    await expect(canvas.getByRole('button', { name: 'Abmelden' })).toBeVisible();
  },
});

/** @summary Tastatur: Escape schließt das Menü, der Fokus geht zurück auf den Avatar. */
export const CloseWithEscape = meta.story({
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Konto von Ada Lovelace' });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveFocus();
  },
});

/** @summary Abmelden schließt das Menü. */
export const Logout = meta.story({
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Konto von Ada Lovelace' });
    await userEvent.click(button);
    await userEvent.click(canvas.getByRole('button', { name: 'Abmelden' }));
    await expect(canvas.queryByRole('button', { name: 'Abmelden' })).not.toBeInTheDocument();
  },
});

/** @summary Langer Name und lange E-Mail-Adresse werden gekürzt. */
export const LongEmail = meta.story({
  args: {
    user: {
      id: 2,
      firstName: 'Maximiliane',
      lastName: 'Mustermann-Schmidt',
      email: 'maximiliane.mustermann-schmidt@ein-sehr-langer-firmenname.example',
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Konto von Maximiliane/ }));
  },
});
