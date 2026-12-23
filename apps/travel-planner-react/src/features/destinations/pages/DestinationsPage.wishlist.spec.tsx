/**
 * Integrationstest der Katalogseite: Reiseziele zur Wishlist hinzufügen.
 *
 * @remarks
 * Echte Seite mit Store und Thunks; nur die HTTP-Aufrufe des `apiClient` sind
 * ersetzt. Geprüft werden Gast-Weiterleitung, Hinzufügen, Duplikat-Schutz
 * (Doppelklick, bereits gemerkte Ziele) und die Fehlermeldung.
 */

/* Imports */
import { act, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';

import type { AuthSession } from '@/schemas/auth.schema';
import type { Destination } from '@/schemas/destination.schema';

import { loginUser } from '@/features/auth';
import { apiClient, ApiError } from '@/services/api-client';
import { renderWithProviders } from '@/test-utils';

import { DestinationsPage } from './DestinationsPage';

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

/** Nur die Felder, die Karte, Filter und Wishlist-Kopie nutzen. */
const createDestination = (id: number, title: string, slug: string): Destination =>
  ({
    id,
    slug,
    title,
    country: 'Testland',
    description: `Beschreibung von ${title}`,
    season: 'Sommer',
    tags: ['Meer'],
    price: 799,
    duration: 5,
    imageUrl: `https://example.com/${id}.jpg`,
  }) as Destination;

const lissabon = createDestination(1, 'Lissabon', 'lissabon-pt');
const kreta = createDestination(2, 'Kreta', 'kreta-gr');

/** Kreta ist schon gemerkt. */
const savedKreta = { ...kreta, id: 50, destinationId: kreta.id, userId: 7 };

/* Functions */

/** GET-Antworten je Endpunkt: Katalog, eigene Wishlist, Duplikat-Suche. */
function mockGet() {
  return vi.spyOn(apiClient, 'get').mockImplementation((url, config) => {
    if (url === '/destinations') return Promise.resolve({ data: [lissabon, kreta] });
    // Duplikat-Suche im Service: Lissabon ist serverseitig noch nicht gemerkt
    if ((config?.params as { destinationId?: number } | undefined)?.destinationId)
      return Promise.resolve({ data: [] });
    return Promise.resolve({ data: [savedKreta] });
  });
}

async function setup({ signedIn = true } = {}) {
  mockGet();
  const result = renderWithProviders(
    <Routes>
      <Route path="/destinations" element={<DestinationsPage />} />
      <Route path="/login" element={<h1>Anmelden</h1>} />
    </Routes>,
    { route: '/destinations' },
  );

  if (signedIn) {
    act(() => {
      result.store.dispatch(
        loginUser.fulfilled(session, 'test', {
          email: '',
          password: '',
          remember: false,
        }),
      );
    });
    // Warten, bis die Wishlist geladen ist und Kreta als gemerkt gilt
    await screen.findByRole('button', { name: /In deiner Wishlist/ });
  } else {
    await screen.findAllByRole('article');
  }
  return result;
}

describe('DestinationsPage – Zur Wishlist', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('schickt Gäste zum Login', async () => {
    const post = vi.spyOn(apiClient, 'post');
    const { user } = await setup({ signedIn: false });

    await user.click(screen.getByRole('button', { name: 'Lissabon zur Wishlist hinzufügen' }));

    expect(screen.getByRole('heading', { name: 'Anmelden' })).toBeVisible();
    expect(post).not.toHaveBeenCalled();
  });

  it('zeigt bereits gemerkte Ziele als „In deiner Wishlist“', async () => {
    await setup();

    expect(screen.getByRole('button', { name: /In deiner Wishlist/ })).toBeDisabled();
    expect(
      screen.queryByRole('button', { name: 'Kreta zur Wishlist hinzufügen' }),
    ).not.toBeInTheDocument();
  });

  it('fügt ein Ziel hinzu und legt bei Doppelklick nur einen Eintrag an', async () => {
    // Antwort zurückhalten, damit der Zwischenzustand sichtbar bleibt
    let respond!: () => void;
    const post = vi.spyOn(apiClient, 'post').mockImplementation(
      (_url, body) =>
        new Promise((resolve) => {
          respond = () => resolve({ data: { ...(body as object), id: 51 } });
        }),
    );
    const { user } = await setup();

    await user.dblClick(screen.getByRole('button', { name: 'Lissabon zur Wishlist hinzufügen' }));

    expect(screen.getByRole('button', { name: 'Lissabon zur Wishlist hinzufügen' })).toBeDisabled();
    expect(screen.getByText('Wird gemerkt …')).toBeVisible();

    await act(async () => respond());

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(
      '/wishlist',
      expect.objectContaining({
        destinationId: 1,
        userId: 7,
        title: 'Lissabon',
      }),
    );
    expect(screen.getAllByRole('button', { name: /In deiner Wishlist/ })).toHaveLength(2);
  });

  it('zeigt eine Fehlermeldung, wenn das Speichern scheitert', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(new ApiError('Speichern fehlgeschlagen.', 500));
    const { user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Lissabon zur Wishlist hinzufügen' }));

    expect(await screen.findByText('Speichern fehlgeschlagen.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Lissabon zur Wishlist hinzufügen' })).toBeEnabled();
  });
});
