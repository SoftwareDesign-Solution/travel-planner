// @vitest-environment node
/**
 * Tests für GET /api/destinations/[slug] mit ersetztem Destination-Service.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import type { Destination } from '@/schemas/destination.schema';

import { getDestinationBySlug } from '@/services/destination.service';

import { GET } from './route';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/services/destination.service', () => ({ getDestinationBySlug: vi.fn() }));

/* Functions */

/** Schickt eine Anfrage mit dem Slug an den Handler. */
function get(slug: string) {
  return GET(new Request(`http://localhost/api/destinations/${slug}`), {
    params: Promise.resolve({ slug }),
  });
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('GET /api/destinations/[slug]', () => {
  it('liefert das Reiseziel', async () => {
    vi.mocked(getDestinationBySlug).mockResolvedValue({ id: 3, slug: 'lissabon-pt' } as Destination);

    const response = await get('lissabon-pt');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 3, slug: 'lissabon-pt' });
    expect(getDestinationBySlug).toHaveBeenCalledWith('lissabon-pt');
  });

  it('antwortet mit 404 für unbekannte Slugs', async () => {
    vi.mocked(getDestinationBySlug).mockResolvedValue(null);

    const response = await get('atlantis-xx');

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'Reiseziel nicht gefunden' });
  });

  it('antwortet mit 500 bei Datenbankfehlern', async () => {
    vi.mocked(getDestinationBySlug).mockRejectedValue(new Error('connect ECONNREFUSED'));

    expect((await get('lissabon-pt')).status).toBe(500);
  });
});
