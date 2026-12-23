/**
 * Integrationstest der Seite „Meine Reisen“: Abschnitte, Status, Bearbeiten und Löschen.
 *
 * @remarks
 * Wie der Test der Wishlist-Seite: echter Store, nur die HTTP-Aufrufe des
 * `apiClient` sind ersetzt, die Anmeldung wird direkt im Store gesetzt. Die
 * Daten liegen relativ zum heutigen Tag, damit der Test an jedem Tag gleich läuft.
 */

/* Imports */
import { act, screen, within } from '@testing-library/react';

import type { AuthSession } from '@/schemas/auth.schema';
import type { Trip } from '@/schemas/trip.schema';

import { loginUser } from '@/features/auth';
import { apiClient } from '@/services/api-client';
import { renderWithProviders } from '@/test-utils';
import { toIsoDate } from '@/utils/iso-date';

import { TripsPage } from './TripsPage';

/* Constants */
const session: AuthSession = {
  accessToken: 'test-token',
  user: { id: 7, firstName: 'Mia', lastName: 'Muster', email: 'mia@example.com' },
  expiresAt: Date.now() + 60 * 60 * 1000,
};

/* Functions */

/** Datum in `days` Tagen als `JJJJ-MM-TT`. */
function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function trip(id: number, title: string, start: number, end: number, notes?: string): Trip {
  return {
    id,
    userId: 7,
    wishlistId: id,
    title,
    country: 'Testland',
    tags: ['Städtereise'],
    imageUrl: `https://example.com/${id}.jpg`,
    price: 500,
    duration: 4,
    startDate: inDays(start),
    endDate: inDays(end),
    notes,
  };
}

const trips = [
  trip(1, 'Marrakesch', 23, 28),
  trip(2, 'Edinburgh', -2, 2, 'Hotel in der Old Town'),
  trip(3, 'Kreta', -100, -91),
];

/** Karte einer Reise anhand des Titels. */
function getCard(title: string) {
  return screen.getByRole('heading', { name: new RegExp(title) }).closest('article') as HTMLElement;
}

async function setup(data: Trip[] = trips) {
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data });
  const result = renderWithProviders(<TripsPage />, { route: '/trips' });
  act(() => {
    result.store.dispatch(
      loginUser.fulfilled(session, 'test', { email: '', password: '', remember: false }),
    );
  });
  return result;
}

describe('TripsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('teilt in kommende und vergangene Reisen und zeigt Anzahl und Nächte', async () => {
    await setup();

    const upcoming = await screen.findByRole('region', { name: 'Kommende Reisen' });
    const past = screen.getByRole('region', { name: 'Vergangene Reisen' });

    // Laufende Reise zuerst, dann nach Startdatum
    const titles = within(upcoming)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(['Edinburgh, Testland', 'Marrakesch, Testland']);
    expect(within(upcoming).getByText('2 Reisen · 9 Nächte')).toBeVisible();
    expect(within(past).getByText('1 Reise')).toBeVisible();

    expect(within(getCard('Edinburgh')).getByText('läuft gerade')).toBeVisible();
    expect(within(getCard('Marrakesch')).getByText('in 23 Tagen')).toBeVisible();
    expect(within(getCard('Kreta')).getByText('vorbei')).toBeVisible();
    expect(within(getCard('Edinburgh')).getByText('Hotel in der Old Town')).toBeVisible();
  });

  it('zeigt ohne Reisen den Leerzustand mit Link zur Wishlist', async () => {
    await setup([]);

    expect(await screen.findByRole('heading', { name: 'Noch keine Reise geplant' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Zur Wishlist' })).toHaveAttribute('href', '/wishlist');
  });

  it('löscht eine Reise nach der Rückfrage', async () => {
    const remove = vi.spyOn(apiClient, 'delete').mockResolvedValue({ data: {} });
    const { user } = await setup();
    await screen.findByRole('region', { name: 'Kommende Reisen' });

    await user.click(screen.getByRole('button', { name: 'Reise nach Kreta löschen' }));
    const confirm = screen.getByRole('group', { name: 'Reise nach Kreta entfernen?' });
    expect(within(confirm).getByText(/Das Ziel bleibt in deiner Wishlist/)).toBeVisible();
    await user.click(within(confirm).getByRole('button', { name: 'Entfernen' }));

    expect(remove).toHaveBeenCalledWith('/trips/3');
    expect(screen.queryByRole('region', { name: 'Vergangene Reisen' })).not.toBeInTheDocument();
  });

  it('bearbeitet eine laufende Reise, ohne das Startdatum zu beanstanden', async () => {
    const put = vi
      .spyOn(apiClient, 'put')
      .mockImplementation((_url, body) => Promise.resolve({ data: body }));
    const { user } = await setup();
    await screen.findByRole('region', { name: 'Kommende Reisen' });

    await user.click(screen.getByRole('button', { name: 'Reise nach Edinburgh bearbeiten' }));
    const dialog = screen.getByRole('dialog', { name: 'Reise bearbeiten' });
    const notes = within(dialog).getByLabelText('Notizen');
    await user.clear(notes);
    await user.type(notes, 'Castle-Tickets in der Mail');
    await user.click(within(dialog).getByRole('button', { name: 'Reise speichern' }));

    expect(put).toHaveBeenCalledWith(
      '/trips/2',
      expect.objectContaining({ id: 2, userId: 7, notes: 'Castle-Tickets in der Mail' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(getCard('Edinburgh')).getByText('Castle-Tickets in der Mail')).toBeVisible();
  });
});
