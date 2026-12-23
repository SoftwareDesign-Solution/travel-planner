/**
 * Integrationstest der Wishlist-Seite: Bearbeiten, Entfernen und Reise planen.
 *
 * @remarks
 * Echte Seite mit Store, Thunks, Dialog und Formular; nur die HTTP-Aufrufe des
 * `apiClient` sind ersetzt. Die Anmeldung wird direkt im Store gesetzt, ein
 * Login-Formular braucht dieser Test nicht.
 */

/* Imports */
import { act, screen, within } from '@testing-library/react';

import type { AuthSession } from '@/schemas/auth.schema';
import type { Trip } from '@/schemas/trip.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import { loginUser } from '@/features/auth';
import { apiClient, ApiError } from '@/services/api-client';
import { renderWithProviders } from '@/test-utils';
import { toIsoDate } from '@/utils/iso-date';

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

/** Datum in `days` Tagen als `JJJJ-MM-TT` (unabhängig vom Tag des Testlaufs). */
function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Geplante Reise nach Lissabon (Wishlist-Eintrag 1). */
const lisbonTrip: Trip = {
  id: 5,
  userId: 7,
  wishlistId: 1,
  title: 'Lissabon',
  country: 'Portugal',
  tags: ['Städtereise'],
  imageUrl: 'https://example.com/lissabon.jpg',
  price: 749,
  duration: 5,
  startDate: inDays(30),
  endDate: inDays(35),
};

/* Functions */

/** Karte eines Eintrags anhand des Titels. */
function getCard(title: string) {
  return screen.getByRole('heading', { name: new RegExp(title) }).closest('article') as HTMLElement;
}

async function setup(trips: Trip[] = []) {
  // vi.spyOn(apiClient, 'get').mockResolvedValue({ data: entries });
  // Ab Phase 11 lädt die Seite auch die Reisen: Antwort je Pfad
  vi.spyOn(apiClient, 'get').mockImplementation((url, config) => {
    if (url === '/trips') {
      const wishlistId = (config?.params as { wishlistId?: number } | undefined)?.wishlistId;
      return Promise.resolve({
        data: trips.filter((trip) => wishlistId === undefined || trip.wishlistId === wishlistId),
      });
    }
    if (url === '/wishlist/1') return Promise.resolve({ data: entries[0] });
    return Promise.resolve({ data: entries });
  });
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
  it('verhindert das Löschen eines Eintrags mit geplanten Reisen', async () => {
    const remove = vi.spyOn(apiClient, 'delete');
    const { user } = await setup([lisbonTrip]);

    await user.click(screen.getByRole('button', { name: 'Lissabon löschen' }));
    await user.click(screen.getByRole('button', { name: 'Entfernen' }));

    // Meldung in der betroffenen Karte, nichts gelöscht
    expect(
      await within(getCard('Lissabon')).findByText('Für dieses Ziel sind noch Reisen geplant.'),
    ).toBeVisible();
    expect(remove).not.toHaveBeenCalled();
  });

  it('zeigt den Hinweis auf eine geplante Reise mit Link zu /trips', async () => {
    await setup([lisbonTrip]);

    const card = getCard('Lissabon');
    expect(await within(card).findByText(/Geplant:/)).toBeVisible();
    expect(within(card).getByRole('link', { name: 'Zur Reise' })).toHaveAttribute('href', '/trips');
    expect(within(getCard('Hütte')).queryByText(/Geplant:/)).not.toBeInTheDocument();
  });

  it('plant eine Reise im Dialog und zeigt danach den Hinweis', async () => {
    const post = vi
      .spyOn(apiClient, 'post')
      .mockImplementation((_url, body) =>
        Promise.resolve({ data: { ...(body as object), id: 9 } }),
      );
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Reise planen: Lissabon' }));
    const dialog = screen.getByRole('dialog', { name: 'Reise planen' });

    await user.type(within(dialog).getByLabelText('Startdatum'), inDays(30));
    await user.type(within(dialog).getByLabelText('Enddatum'), inDays(35));
    expect(within(dialog).getByText(/5 Nächte · passt zur empfohlenen Dauer/)).toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: 'Reise speichern' }));

    // Kartendaten aus dem Wishlist-Eintrag, den der Service selbst geladen hat
    expect(post).toHaveBeenCalledWith(
      '/trips',
      expect.objectContaining({
        userId: 7,
        wishlistId: 1,
        title: 'Lissabon',
        startDate: inDays(30),
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await within(getCard('Lissabon')).findByText(/Geplant:/)).toBeVisible();
  });
});
