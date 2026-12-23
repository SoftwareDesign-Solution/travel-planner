/**
 * WishlistPage-Stories – gefüllte Wishlist, Filterung, Bearbeiten, Löschen und Leerzustand.
 *
 * Lösung zur Workshop-Aufgabe 9
 */

/* Imports */
import { http, HttpResponse } from 'msw';
import { expect, screen, waitFor } from 'storybook/test';

import type { Wishlist } from '@/schemas/wishlist.schema';

import { mockDestinations } from '@/mocks/destinations';
import { API_BASE_URL } from '@/services/api-client';

import preview from '../../../../.storybook/preview';
import { wishlistSlice } from '../store/wishlist.slice';
import { WishlistPage } from './WishlistPage';

/* Constants */
const user = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };
const session = { accessToken: 'story-token', user, expiresAt: Date.now() + 3_600_000 };

const entries: Wishlist[] = mockDestinations.map((destination) => ({
  ...destination,
  destinationId: destination.id,
  userId: user.id,
}));

const longTitleEntry: Wishlist = {
  ...entries[0],
  title: 'Lissabon und die Atlantikküste',
};

/** Startzustand: angemeldet, Wishlist bereits geladen. */
const withWishlist = (items: Wishlist[]) => ({
  preloadedState: {
    auth: { session, status: 'succeeded', error: null },
    wishlist: {
      ...wishlistSlice.getInitialState(),
      items,
      status: 'succeeded',
    },
  },
});

const meta = preview.meta({
  title: 'Reiseziele/WishlistPage',
  component: WishlistPage,
  beforeEach: ({ msw }) => {
    msw.use(
      http.delete(`${API_BASE_URL}/wishlist/:id`, () => HttpResponse.json({})),
      // Ab Phase 11: Reisen für „Geplant: …“ und die Prüfung vor dem Löschen (keine geplant)
      http.get(`${API_BASE_URL}/trips`, () => HttpResponse.json([])),
    );
  },
});

/** @summary Gefüllte Wishlist mit Bild, Angaben und Aktionen je Karte. */
export const WithEntries = meta.story({
  parameters: withWishlist(entries),
});

/** @summary Leerer Start mit Link zum Katalog. */
export const Empty = meta.story({
  parameters: withWishlist([]),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Deine Wishlist ist noch leer')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Ziele entdecken' })).toBeVisible();
  },
});

/** @summary „Bearbeiten“ öffnet das Formular mit den Werten des Eintrags. */
export const EditEntry = meta.story({
  parameters: withWishlist(entries),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Lissabon bearbeiten' }),
    );
    // Der Dialog liegt per Portal direkt im body, daher screen statt canvas
    const title = await screen.findByRole('textbox', { name: 'Titel' });
    await expect(title).toHaveValue('Lissabon');
  },
});

/** @summary Offene Rückfrage, bei 360 px auf Beschnitt prüfen. */
export const ConfirmRemove = meta.story({
  parameters: withWishlist(entries),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Lissabon löschen' }),
    );
    const confirm = canvas.getByRole('button', { name: 'Entfernen' });
    await expect(confirm).toBeVisible();
  },
});

/** @summary Nur der gewählte Eintrag verschwindet. */
export const RemoveEntry = meta.story({
  parameters: withWishlist(entries),
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Lissabon löschen' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Entfernen' }),
    );
    await step('Nur Lissabon fehlt', async () => {
      await waitFor(() =>
        expect(canvas.queryByText('Lissabon')).toBeNull(),
      );
      await expect(canvas.getByText('Kyoto')).toBeVisible();
    });
  },
});

/** @summary Nach dem letzten Eintrag erscheint der Leerzustand. */
export const RemoveLastEntry = meta.story({
  parameters: withWishlist(entries.slice(0, 1)),
  play: async ({ canvas, userEvent, step }) => {
    const name = 'Ziele entdecken';
    await expect(canvas.queryByRole('link', { name })).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Lissabon löschen' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Entfernen' }),
    );
    await step('Leerzustand erscheint', async () => {
      const link = await canvas.findByRole('link', { name });
      await expect(canvas.queryByText('Lissabon')).toBeNull();
      const message = canvas.getByText('Deine Wishlist ist noch leer');
      await expect(message).toBeVisible();
      await expect(link).toHaveAttribute('href', '/destinations');
    });
  },
});

/** @summary Suche grenzt die Liste ein, ohne Treffer erscheint ein eigener Hinweis. */
export const FilterEntries = meta.story({
  parameters: withWishlist(entries),
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole('searchbox');
    await userEvent.type(search, 'Kyoto');
    await expect(canvas.queryByText('Lissabon')).toBeNull();
    await expect(canvas.getByText('Kyoto')).toBeVisible();
    await userEvent.type(search, 'xyz');
    await expect(canvas.getByText('Keine passenden Einträge')).toBeVisible();
  },
});

/** @summary Langer Titel in der Liste (Kapitel 17). */
export const WithLongTitle = meta.story({
  parameters: withWishlist([longTitleEntry, ...entries.slice(1)]),
});
