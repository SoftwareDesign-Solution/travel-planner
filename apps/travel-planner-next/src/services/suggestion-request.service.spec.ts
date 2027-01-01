/**
 * Tests für Tageslimit und Protokoll der KI-Anfragen mit nachgebautem Drizzle-Client.
 *
 * @remarks
 * Die Transaktion läuft im Ersatz auf demselben Client; die Sperre (`FOR UPDATE`)
 * wirkt nur in PostgreSQL. Geprüft wird, dass sie angefordert wird.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import { suggestionRequests } from '@/db/drizzle/schemas/suggestion-requests';
import { users } from '@/db/drizzle/schemas/users';
import { getDailyLimit } from '@/lib/ai/daily-limit';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import {
  completeRequest,
  getRemainingRequests,
  releaseRequest,
  reserveRequest,
} from './suggestion-request.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));
vi.mock('@/lib/ai/daily-limit', () => ({ getDailyLimit: vi.fn() }));

/* Constants */
const USER_ID = 7;
const REQUEST = { provider: 'llm', mode: 'database' } as const;

beforeEach(() => {
  resetDb();
  vi.mocked(getDailyLimit).mockReturnValue(5);
});

describe('getRemainingRequests', () => {
  it('zieht die heutigen Anfragen vom Tageslimit ab', async () => {
    mockResults([{ count: 2 }]);

    await expect(getRemainingRequests(USER_ID)).resolves.toBe(3);
    expect(queries[0].from).toHaveBeenCalledWith(suggestionRequests);
    expect(sqlOf(queries[0]).params).toEqual([USER_ID, 'Europe/Berlin']);
  });

  it('liefert nie weniger als 0, auch wenn das Limit gesenkt wurde', async () => {
    mockResults([{ count: 8 }]);

    await expect(getRemainingRequests(USER_ID)).resolves.toBe(0);
  });
});

describe('reserveRequest', () => {
  it('sperrt den Benutzer, zählt und trägt die Anfrage ein', async () => {
    // Sperre, Zählen, Eintragen
    mockResults([{ id: USER_ID }], [{ count: 1 }], [{ id: 42 }]);

    await expect(reserveRequest(USER_ID, REQUEST)).resolves.toEqual({
      id: 42,
      remainingToday: 3,
    });
    expect(db.transaction).toHaveBeenCalledOnce();
    expect(queries[0].from).toHaveBeenCalledWith(users);
    expect(queries[0].for).toHaveBeenCalledWith('update');
    expect(queries[2].values).toHaveBeenCalledWith({ userId: USER_ID, ...REQUEST });
  });

  it('trägt nichts ein, wenn das Tageslimit erreicht ist', async () => {
    mockResults([{ id: USER_ID }], [{ count: 5 }]);

    await expect(reserveRequest(USER_ID, REQUEST)).resolves.toBeNull();
    expect(db.insert).not.toHaveBeenCalled();
  });

  it('sperrt das Sprachmodell bei einem Limit von 0', async () => {
    vi.mocked(getDailyLimit).mockReturnValue(0);
    mockResults([{ id: USER_ID }], [{ count: 0 }]);

    await expect(reserveRequest(USER_ID, REQUEST)).resolves.toBeNull();
  });
});

describe('releaseRequest', () => {
  it('löscht die Anfrage', async () => {
    await releaseRequest(42);

    expect(db.delete).toHaveBeenCalledWith(suggestionRequests);
    expect(sqlOf(queries[0])).toEqual({ sql: '"suggestion_requests"."id" = $1', params: [42] });
  });
});

describe('completeRequest', () => {
  it('speichert die Dauer in ganzen Millisekunden', async () => {
    await completeRequest(42, 1234.6);

    expect(queries[0].set).toHaveBeenCalledWith({ durationMs: 1235 });
    expect(sqlOf(queries[0])).toEqual({ sql: '"suggestion_requests"."id" = $1', params: [42] });
  });
});
