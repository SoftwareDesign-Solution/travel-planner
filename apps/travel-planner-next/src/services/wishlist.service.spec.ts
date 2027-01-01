/**
 * Tests für den Wishlist-Service mit nachgebautem Drizzle-Client – ohne Datenbank.
 *
 * @remarks
 * Geprüft wird, was der Service an Drizzle übergibt (Tabelle, Werte, Bedingung)
 * und wie er die Antwort umwandelt. Wichtig ist vor allem, dass jede Abfrage nach
 * der `userId` filtert: Fremde Einträge sind „nicht gefunden“.
 *
 * @workshop next
 * @exercise next/24.3 Suchkomponente automatisiert testen\Abfrage der Wishlist testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import type { Destination } from '@/schemas/destination.schema';
import type { WishlistFormValues } from '@/schemas/wishlist.schema';

import { wishlist } from '@/db/drizzle/schemas/wishlist';
import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import {
  addToWishlist,
  createOwnWishlistEntry,
  findWishlistEntry,
  findWishlistEntryBySlug,
  getWishlist,
  getWishlistOverview,
  getWishlistPage,
  removeFromWishlist,
  replaceWishlistEntry,
  toWishlist,
  toWishlistEntry,
  updateWishlistEntry,
} from './wishlist.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheTag: vi.fn() }));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */
const USER_ID = 7;

const DETAILS = {
  flightTime: 'ca. 3 h',
  language: 'Portugiesisch',
  monthlyRatings: [3, 3, 4, 4, 5, 5, 5, 5, 5, 4, 3, 3],
  priceDescription: 'Flug und Hotel',
  costs: [],
  coordinates: { latitude: 38.72, longitude: -9.14 },
  highlights: [],
  similarDestinationIds: [],
};

/** Zeile der Tabelle `destinations`, wie Drizzle sie liefert. */
const DESTINATION_ROW = {
  id: 3,
  slug: 'lissabon-pt',
  title: 'Lissabon',
  description: 'Altstadt, Aussichtspunkte und Fado',
  country: 'Portugal',
  season: 'Frühling',
  tags: ['Stadt', 'Kultur'],
  price: 749,
  duration: 4,
  durationMax: null,
  imageUrl: 'https://example.com/lissabon.jpg',
  details: DETAILS,
};

/** Kopie aus dem Katalog in der Tabelle `wishlist`. */
const CATALOG_ROW = {
  ...DESTINATION_ROW,
  id: 11,
  userId: USER_ID,
  destinationId: 3,
};

/** Eigener Eintrag („Ziel hinzufügen“): ohne Katalog-Verweis, Slug und Details. */
const OWN_ROW = {
  id: 12,
  userId: USER_ID,
  destinationId: null,
  slug: null,
  title: 'Gardasee',
  description: 'Baden, Wandern und Radfahren',
  country: 'Italien',
  season: 'Sommer',
  tags: ['See'],
  price: 400,
  duration: 5,
  durationMax: 7,
  imageUrl: '',
  details: null,
};

/** Geprüfte Formularwerte für eigene Einträge. */
const FORM_VALUES: WishlistFormValues = {
  title: 'Gardasee',
  country: 'Italien',
  description: 'Baden, Wandern und Radfahren',
  season: 'Sommer',
  tags: ['See'],
  price: 400,
  duration: 5,
  imageUrl: '',
};

beforeEach(() => {
  resetDb();
});

describe('toWishlist', () => {
  it('lässt leere Felder eines eigenen Eintrags weg', () => {
    const entry = toWishlist(OWN_ROW);

    expect(entry).not.toHaveProperty('destinationId');
    expect(entry).not.toHaveProperty('slug');
    expect(entry).not.toHaveProperty('details');
    expect(entry.durationMax).toBe(7);
  });

  it('behält Katalog-Verweis, Slug und Details einer Kopie', () => {
    const entry = toWishlist(CATALOG_ROW);

    expect(entry).toMatchObject({ destinationId: 3, slug: 'lissabon-pt', details: DETAILS });
    expect(entry).not.toHaveProperty('durationMax');
  });

  it('lehnt Zeilen mit unbekannter Saison ab', () => {
    expect(() => toWishlist({ ...OWN_ROW, season: 'Regenzeit' })).toThrow();
  });
});

describe('toWishlistEntry', () => {
  it('macht aus der ID des Reiseziels den Katalog-Verweis', () => {
    const destination = { ...DESTINATION_ROW, durationMax: undefined } as Destination;

    const entry = toWishlistEntry(destination, USER_ID);

    expect(entry).toMatchObject({ destinationId: 3, userId: USER_ID, slug: 'lissabon-pt' });
    expect(entry).not.toHaveProperty('id');
  });
});

describe('getWishlist', () => {
  it('lädt nur die Einträge des Benutzers', async () => {
    mockResults([CATALOG_ROW, OWN_ROW]);

    const entries = await getWishlist(USER_ID);

    expect(entries.map((entry) => entry.id)).toEqual([11, 12]);
    expect(db.select).toHaveBeenCalledOnce();
    expect(queries[0].from).toHaveBeenCalledWith(wishlist);
    expect(sqlOf(queries[0])).toEqual({ sql: '"wishlist"."user_id" = $1', params: [USER_ID] });
    expect(queries[0].orderBy).toHaveBeenCalledOnce();
  });

  it('liefert eine leere Liste ohne Einträge', async () => {
    await expect(getWishlist(USER_ID)).resolves.toEqual([]);
  });
});

describe('getWishlistPage', () => {
  const FIRST_PAGE = { page: 1, pageSize: 4 } as const;

  it('lädt nur die Zeilen der Seite und zählt alle Treffer des Benutzers', async () => {
    mockResults([CATALOG_ROW, OWN_ROW], 12);

    const result = await getWishlistPage(USER_ID, DEFAULT_DESTINATION_FILTER, {
      page: 3,
      pageSize: 4,
    });

    expect(result.items.map((entry) => entry.id)).toEqual([11, 12]);
    expect(result.total).toBe(12);
    expect(sqlOf(queries[0])).toEqual({ sql: '"wishlist"."user_id" = $1', params: [USER_ID] });
    expect(queries[0].limit).toHaveBeenCalledWith(4);
    expect(queries[0].offset).toHaveBeenCalledWith(8);
    // Gezählt wird mit derselben Bedingung
    expect(db.$count).toHaveBeenCalledWith(wishlist, queries[0].where.mock.lastCall?.[0]);
  });

  it('verknüpft Benutzer, Suche, Saison und Tags mit UND', async () => {
    mockResults([], 0);
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, search: ' see ', season: 'Sommer', tags: ['Strand'] },
      FIRST_PAGE,
    );

    const { sql, params } = sqlOf(queries[0]);
    expect(sql).toBe(
      '("wishlist"."user_id" = $1 and ("wishlist"."title" ilike $2 or ' +
        '"wishlist"."country" ilike $3 or "wishlist"."description" ilike $4) and ' +
        '"wishlist"."season" = $5 and "wishlist"."tags" @> $6)',
    );
    expect(params.slice(0, 5)).toEqual([USER_ID, '%see%', '%see%', '%see%', 'Sommer']);
  });

  it('sucht nach Sonderzeichen von LIKE wörtlich', async () => {
    mockResults([], 0);
    await getWishlistPage(USER_ID, { ...DEFAULT_DESTINATION_FILTER, search: '50%_' }, FIRST_PAGE);

    expect(sqlOf(queries[0]).params[1]).toBe('%50\\%\\_%');
  });
});

describe('getWishlistOverview', () => {
  it('zählt die Einträge und sammelt die Tags ohne Doppelte', async () => {
    mockResults([{ tags: ['Stadt', 'Kultur'] }, { tags: ['Kultur', 'Meer'] }]);

    await expect(getWishlistOverview(USER_ID)).resolves.toEqual({
      entryCount: 2,
      availableTags: ['Kultur', 'Meer', 'Stadt'],
    });
    expect(sqlOf(queries[0]).params).toEqual([USER_ID]);
  });
});

describe('findWishlistEntry', () => {
  it('sucht nach Benutzer und Reiseziel', async () => {
    mockResults([CATALOG_ROW]);

    const entry = await findWishlistEntry(3, USER_ID);

    expect(entry?.id).toBe(11);
    expect(sqlOf(queries[0])).toEqual({
      sql: '("wishlist"."user_id" = $1 and "wishlist"."destination_id" = $2)',
      params: [USER_ID, 3],
    });
  });

  it('liefert null, wenn das Reiseziel nicht gemerkt ist', async () => {
    mockResults([]);

    await expect(findWishlistEntry(3, USER_ID)).resolves.toBeNull();
  });
});

describe('findWishlistEntryBySlug', () => {
  it('sucht nur eigene Ziele ohne Katalog-Verweis, das neueste zuerst', async () => {
    mockResults([{ ...OWN_ROW, slug: 'rom-it' }]);

    const entry = await findWishlistEntryBySlug('rom-it', USER_ID);

    expect(entry?.slug).toBe('rom-it');
    expect(sqlOf(queries[0])).toEqual({
      sql: '("wishlist"."slug" = $1 and "wishlist"."user_id" = $2 and "wishlist"."destination_id" is null)',
      params: ['rom-it', USER_ID],
    });
    expect(queries[0].limit).toHaveBeenCalledWith(1);
  });
});

describe('addToWishlist', () => {
  it('kopiert das Reiseziel aus der Datenbank und liefert den Eintrag', async () => {
    // Reiseziel laden, eintragen, Eintrag lesen
    mockResults([DESTINATION_ROW], [], [CATALOG_ROW]);

    const entry = await addToWishlist(3, USER_ID);

    expect(entry?.id).toBe(11);
    expect(db.insert).toHaveBeenCalledWith(wishlist);
    expect(queries[1].values).toHaveBeenCalledWith(
      expect.objectContaining({ destinationId: 3, userId: USER_ID, title: 'Lissabon' }),
    );
    // Doppelte Klicks: die Unique-Einschränkung greift, kein Fehler
    expect(queries[1].onConflictDoNothing).toHaveBeenCalledOnce();
  });

  it('trägt nichts ein, wenn es das Reiseziel nicht gibt', async () => {
    mockResults([]);

    await expect(addToWishlist(99, USER_ID)).resolves.toBeNull();
    expect(db.insert).not.toHaveBeenCalled();
  });
});

describe('createOwnWishlistEntry', () => {
  it('speichert die Formularwerte mit Besitzer und Angaben der KI', async () => {
    mockResults([{ ...OWN_ROW, slug: 'gardasee-it' }]);

    const entry = await createOwnWishlistEntry(FORM_VALUES, USER_ID, { slug: 'gardasee-it' });

    expect(entry.slug).toBe('gardasee-it');
    expect(queries[0].values).toHaveBeenCalledWith({
      ...FORM_VALUES,
      userId: USER_ID,
      slug: 'gardasee-it',
    });
    expect(queries[0].returning).toHaveBeenCalledOnce();
  });
});

describe('replaceWishlistEntry', () => {
  it('schreibt eine geleerte Höchstdauer als null', async () => {
    mockResults([{ ...OWN_ROW, durationMax: null }]);

    const entry = await replaceWishlistEntry(12, USER_ID, FORM_VALUES);

    expect(entry).not.toHaveProperty('durationMax');
    expect(queries[0].set).toHaveBeenCalledWith({ ...FORM_VALUES, durationMax: null });
    expect(sqlOf(queries[0])).toEqual({
      sql: '("wishlist"."id" = $1 and "wishlist"."user_id" = $2)',
      params: [12, USER_ID],
    });
  });

  it('liefert null für fremde oder fehlende Einträge', async () => {
    mockResults([]);

    await expect(replaceWishlistEntry(12, 8, FORM_VALUES)).resolves.toBeNull();
  });
});

describe('updateWishlistEntry', () => {
  it('ändert nur die übergebenen Felder', async () => {
    mockResults([{ ...OWN_ROW, price: 450 }]);

    const entry = await updateWishlistEntry(12, USER_ID, { price: 450 });

    expect(entry?.price).toBe(450);
    expect(queries[0].set).toHaveBeenCalledWith({ price: 450 });
  });
});

describe('removeFromWishlist', () => {
  it('meldet true, wenn ein Eintrag entfernt wurde', async () => {
    mockResults([{ id: 12 }]);

    await expect(removeFromWishlist(12, USER_ID)).resolves.toBe(true);
    expect(db.delete).toHaveBeenCalledWith(wishlist);
    expect(sqlOf(queries[0])).toEqual({
      sql: '("wishlist"."id" = $1 and "wishlist"."user_id" = $2)',
      params: [12, USER_ID],
    });
  });

  it('meldet false für fremde oder fehlende Einträge', async () => {
    mockResults([]);

    await expect(removeFromWishlist(12, 8)).resolves.toBe(false);
  });
});
