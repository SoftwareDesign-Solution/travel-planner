/**
 * Tests für den Auth-Service mit nachgebautem Drizzle-Client – ohne Datenbank.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import { users } from '@/db/drizzle/schemas/users';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import { createUser, findUserByEmail, findUserById } from './auth.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */
const USER = { id: 7, firstName: 'Erika', lastName: 'Mustermann', email: 'erika@example.com' };

beforeEach(() => {
  resetDb();
});

describe('findUserByEmail', () => {
  it('vergleicht die E-Mail klein geschrieben', async () => {
    mockResults([{ ...USER, passwordHash: 'hash' }]);

    await expect(findUserByEmail('Erika@Example.com')).resolves.toMatchObject({
      id: 7,
      passwordHash: 'hash',
    });
    expect(sqlOf(queries[0])).toEqual({
      sql: '"users"."email" = $1',
      params: ['erika@example.com'],
    });
  });

  it('liefert null für unbekannte Adressen', async () => {
    mockResults([]);

    await expect(findUserByEmail('niemand@example.com')).resolves.toBeNull();
  });
});

describe('findUserById', () => {
  it('fragt den Passwort-Hash gar nicht erst ab', async () => {
    mockResults([USER]);

    await expect(findUserById(7)).resolves.toEqual(USER);
    expect(db.select).toHaveBeenCalledWith(
      expect.not.objectContaining({ passwordHash: expect.anything() }),
    );
    expect(sqlOf(queries[0])).toEqual({ sql: '"users"."id" = $1', params: [7] });
  });
});

describe('createUser', () => {
  it('speichert die E-Mail klein geschrieben und liefert den Benutzer ohne Hash', async () => {
    mockResults([USER]);

    const user = await createUser({
      firstName: 'Erika',
      lastName: 'Mustermann',
      email: 'Erika@Example.com',
      passwordHash: 'hash',
    });

    expect(user).toEqual(USER);
    expect(queries[0].values).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'erika@example.com', passwordHash: 'hash' }),
    );
    expect(queries[0].onConflictDoNothing).toHaveBeenCalledWith({ target: users.email });
    expect(queries[0].returning).toHaveBeenCalledWith(
      expect.not.objectContaining({ passwordHash: expect.anything() }),
    );
  });

  it('liefert null, wenn die E-Mail schon vergeben ist', async () => {
    // onConflictDoNothing: keine Zeile zurück
    mockResults([]);

    await expect(
      createUser({ firstName: 'E', lastName: 'M', email: 'erika@example.com', passwordHash: 'x' }),
    ).resolves.toBeNull();
  });
});
