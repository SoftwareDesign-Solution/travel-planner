/**
 * Integrationstest der Wishlist-Seite: Bearbeiten und Entfernen.
 *
 * @remarks
 * Echte Seite mit Store, Thunks, Dialog und Formular; nur die HTTP-Aufrufe des
 * `apiClient` sind ersetzt. Die Anmeldung wird direkt im Store gesetzt, ein
 * Login-Formular braucht dieser Test nicht.
 */

/* Imports */
import { act, screen, within } from '@testing-library/react';

import type { AuthSession } from '@/schemas/auth.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import { loginUser } from '@/features/auth';
import { ApiError, apiClient } from '@/services/api-client';
import { renderWithProviders } from '@/test-utils';

import { WishlistPage } from './WishlistPage';

/* Constants */
const session: AuthSession = {
  accessToken: 'test-token',
  user: {
    id: 7,
    firstName: 'Mia',
    lastName: 'Muster',
    email: 'mia@example.com',
  },
  expiresAt: Date.now() + 60 * 60 * 1000,
};

const entries: Wishlist[] = [
  {
    id: 1,
    userId: 7,
    destinationId: 11,
    slug: 'lissabon-pt',
    title: 'Lissabon',
    country: 'Portugal',
    description: 'Altstadt, Tram und Atlantik.',
    season: 'Frühling',
    tags: ['Städtereise', 'Meer'],
    price: 749,
    duration: 5,
    imageUrl: 'https://example.com/lissabon.jpg',
  },
  {
    id: 2,
    userId: 7,
    title: 'Hütte im Allgäu',
    country: 'Deutschland',
    description: 'Eigenes Ziel ohne Katalog-Bezug.',
    season: 'Winter',
    tags: ['Berge'],
    price: 300,
    duration: 3,
    imageUrl: 'https://example.com/huette.jpg',
  },
];

/* Functions */

/** Karte eines Eintrags anhand des Titels. */
function getCard(title: string) {
  return screen.getByRole('heading', { name: new RegExp(title) }).closest('article')!;
}

async function setup() {
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data: entries });
  const result = renderWithProviders(<WishlistPage />, { route: '/wishlist' });

  // Angemeldet wie nach einem erfolgreichen Login
  act(() => {
    result.store.dispatch(
      loginUser.fulfilled(session, 'test', {
        email: '',
        password: '',
        remember: false,
      }),
    );
  });
  await screen.findAllByRole('article');
  return result;
}

describe('WishlistPage – Wishlist-Mutationen', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lädt die Wishlist des angemeldeten Benutzers', async () => {
    await setup();

    expect(apiClient.get).toHaveBeenCalledWith('/wishlist', {
      params: { userId: 7 },
    });
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('entfernt einen Eintrag erst nach der Rückfrage', async () => {
    const remove = vi.spyOn(apiClient, 'delete').mockResolvedValue({ data: {} });
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Lissabon löschen' }));

    // Rückfrage mit sicherem Standard: Fokus auf „Abbrechen“
    const confirm = screen.getByRole('group', { name: 'Lissabon entfernen?' });
    expect(within(confirm).getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    expect(remove).not.toHaveBeenCalled();

    await user.click(within(confirm).getByRole('button', { name: 'Entfernen' }));

    expect(remove).toHaveBeenCalledWith('/wishlist/1');
    expect(screen.queryByRole('heading', { name: /Lissabon/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('behält den Eintrag bei „Abbrechen“', async () => {
    const remove = vi.spyOn(apiClient, 'delete');
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Lissabon löschen' }));
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }));

    expect(remove).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Lissabon löschen' })).toBeVisible();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('zeigt einen Fehler, wenn das Entfernen scheitert, und behält den Eintrag', async () => {
    // Der Response-Interceptor liefert Fehler bereits als ApiError
    vi.spyOn(apiClient, 'delete').mockRejectedValue(new ApiError('Server nicht erreichbar.', 500));
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Lissabon löschen' }));
    await user.click(screen.getByRole('button', { name: 'Entfernen' }));

    expect(await screen.findByText('Server nicht erreichbar.')).toBeVisible();
    expect(getCard('Lissabon')).toBeInTheDocument();
  });

  it('bearbeitet einen Eintrag im Dialog und ersetzt ihn per PUT', async () => {
    const put = vi
      .spyOn(apiClient, 'put')
      .mockImplementation((_url, body) => Promise.resolve({ data: body }));
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Lissabon bearbeiten' }));

    // Formular mit den Werten des Eintrags
    const dialog = screen.getByRole('dialog', { name: 'Eintrag bearbeiten' });
    expect(within(dialog).getByLabelText('Titel')).toHaveValue('Lissabon');

    const price = within(dialog).getByLabelText('Preis ab (€)');
    await user.clear(price);
    await user.type(price, '999');
    await user.click(within(dialog).getByRole('button', { name: 'Änderungen speichern' }));

    expect(put).toHaveBeenCalledWith(
      '/wishlist/1',
      expect.objectContaining({
        id: 1,
        userId: 7,
        title: 'Lissabon',
        price: 999,
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(getCard('Lissabon')).getByText(/999/)).toBeVisible();
  });

  it('hält den Dialog bei einem Fehler offen und zeigt die Meldung', async () => {
    vi.spyOn(apiClient, 'put').mockRejectedValue(new ApiError('Speichern fehlgeschlagen.', 500));
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Lissabon bearbeiten' }));
    const dialog = screen.getByRole('dialog', { name: 'Eintrag bearbeiten' });
    await user.click(within(dialog).getByRole('button', { name: 'Änderungen speichern' }));

    expect(await within(dialog).findByText('Speichern fehlgeschlagen.')).toBeVisible();
    expect(screen.getByRole('dialog', { name: 'Eintrag bearbeiten' })).toBeInTheDocument();
  });
});
