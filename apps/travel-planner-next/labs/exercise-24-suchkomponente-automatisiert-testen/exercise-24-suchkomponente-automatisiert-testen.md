- [24. Suchkomponente automatisiert testen](#24-suchkomponente-automatisiert-testen)
  - [24.1 Suchfunktion testen](#241-suchfunktion-testen)
  - [24.2 Suchfeld testen](#242-suchfeld-testen)
  - [24.3 Abfrage der Wishlist testen](#243-abfrage-der-wishlist-testen)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-24-suchkomponente-automatisiert-testen`

# 24. Suchkomponente automatisiert testen

In dieser Aufgabe sichern Sie die Suche mit automatisierten Tests ab. Sie testen eine Funktion, eine Komponente und die Datenbankabfrage der Wishlist, jeweils ohne Datenbank und ohne Browser.

**Ausgangslage**

- Vitest ist mit `vitest.config.mts` eingerichtet. `pnpm test` führt alle Dateien mit der Endung `.spec.ts` und `.spec.tsx` aus.
- `vitest`, `jsdom` und `@testing-library/react` sind installiert.
- Kopieren Sie `src/test/mock-db.ts` aus dem Lab-Ordner in Ihr Projekt. Die Datei ersetzt in 24.3 den Datenbank-Client.

## 24.1 Suchfunktion testen

1. Installieren Sie die fehlenden Pakete:

   ```bash
   pnpm add -D @testing-library/user-event @testing-library/jest-dom
   ```

2. Erstellen Sie `src/test/setup.ts`. Die Datei importiert `@testing-library/jest-dom/vitest`. Tragen Sie sie in `vitest.config.mts` unter `setupFiles` ein.
3. Erstellen Sie `src/utils/filter-destinations.spec.ts` und testen Sie `matchesSearch`:
   - Treffer in Titel, Land und Beschreibung
   - Groß- und Kleinschreibung
   - kein Treffer
   - Suchtext nur aus Leerzeichen
4. Testen Sie auch `matchesTags` mit zwei Tags und ohne Tags.

**Akzeptanzkriterien**

- [ ] `pnpm test` läuft ohne Fehler durch.
- [ ] Ändern Sie zum Test in `matchesSearch` den Aufruf `includes` in `startsWith`, schlägt mindestens ein Test fehl. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- `describe`, `it`, `expect` und `vi` brauchen keinen Import, weil in der Konfiguration `globals: true` steht.
- `it.each([…])` führt einen Test mit mehreren Werten aus.
- Ein Test, der nie fehlschlägt, prüft nichts. Bauen Sie deshalb kurz einen Fehler ein.
- `pnpm exec vitest --watch` wiederholt die Tests nach jeder Änderung.
- Dokumentation: [Vitest mit Next.js](https://nextjs.org/docs/app/guides/testing/vitest), [it.each](https://vitest.dev/api/#test-each)

<details>
<summary>Show solution</summary>
<p>

**/src/test/setup.ts**

```ts
import '@testing-library/jest-dom/vitest';
```

**/vitest.config.mts** (Ausschnitt)

```diff
   test: {
     globals: true,
+    setupFiles: ['./src/test/setup.ts'],
```

**/src/utils/filter-destinations.spec.ts**

```ts
/* Imports */
import { type FilterableDestination, matchesSearch, matchesTags } from './filter-destinations';

/* Constants */
const lissabon: FilterableDestination = {
  title: 'Lissabon',
  country: 'Portugal',
  description: 'Historische Straßenbahnen am Tejo.',
  season: 'Frühling',
  tags: ['Städtereise', 'Kultur', 'Meer'],
  price: 749,
};

describe('matchesSearch', () => {
  it.each([
    ['LISS', true],
    ['portugal', true],
    ['tejo', true],
    ['Italien', false],
    ['   ', true],
  ])('Suche „%s“ ergibt %s', (search, expected) => {
    expect(matchesSearch(lissabon, search)).toBe(expected);
  });
});

describe('matchesTags', () => {
  it('verlangt alle gewählten Tags', () => {
    expect(matchesTags(lissabon, ['Kultur', 'Meer'])).toBe(true);
    expect(matchesTags(lissabon, ['Kultur', 'Strand'])).toBe(false);
  });

  it('passt immer, wenn kein Tag gewählt ist', () => {
    expect(matchesTags(lissabon, [])).toBe(true);
  });
});
```

</p>
</details>

## 24.2 Suchfeld testen

Erstellen Sie `src/components/DestinationFilters.spec.tsx`. Katalog und Wishlist verwenden diese Filterleiste.

1. Das Suchfeld zeigt den Suchbegriff aus der Prop `filter`.
2. Tippt der Benutzer einen Buchstaben, meldet die Komponente ihn über `onFilterChange`.
3. Wählt der Benutzer eine Saison, bleibt der Suchbegriff erhalten.
4. „Filter zurücksetzen“ erscheint nur, wenn ein Filter aktiv ist. Ein Klick meldet `DEFAULT_DESTINATION_FILTER`.

**Akzeptanzkriterien**

- [ ] Alle vier Fälle sind getestet.
- [ ] Die Tests suchen Elemente nach Rolle und Beschriftung, nicht nach CSS-Klassen.
- [ ] `pnpm test` läuft ohne Fehler durch.

**Hinweise**

- Ein `<input type="search">` hat die Rolle `searchbox`, ein `<select>` die Rolle `combobox`.
- `getByRole` wirft einen Fehler, wenn nichts passt. Wollen Sie prüfen, dass etwas **fehlt**, verwenden Sie `queryByRole`.
- Die Komponente merkt sich den Filter nicht selbst. Deshalb kommt bei jedem Tastendruck nur der letzte Buchstabe an. Ein Buchstabe reicht für den Test.
- Asynchrone Server Components kann Vitest nicht rendern. Die ganze Wishlist-Seite testen Sie in Aufgabe 25.
- Dokumentation: [Queries](https://testing-library.com/docs/queries/about/), [user-event](https://testing-library.com/docs/user-event/intro/)

<details>
<summary>Show solution</summary>
<p>

**/src/components/DestinationFilters.spec.tsx**

```tsx
/* Imports */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';

import { DestinationFilters } from './DestinationFilters';

/* Functions */

/** Rendert die Filterleiste und liefert, was die Tests brauchen. */
function setup(filter = DEFAULT_DESTINATION_FILTER) {
  const onFilterChange = vi.fn();
  render(
    <DestinationFilters
      filter={filter}
      onFilterChange={onFilterChange}
      availableTags={['Kultur', 'Strand']}
    />,
  );
  return { onFilterChange, user: userEvent.setup() };
}

describe('DestinationFilters', () => {
  it('zeigt den aktuellen Suchbegriff', () => {
    setup({ ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' });

    expect(screen.getByRole('searchbox', { name: 'Suche' })).toHaveValue('Kyoto');
  });

  it('meldet einen neuen Suchbegriff', async () => {
    const { onFilterChange, user } = setup();

    await user.type(screen.getByRole('searchbox', { name: 'Suche' }), 'K');

    expect(onFilterChange).toHaveBeenCalledExactlyOnceWith({
      ...DEFAULT_DESTINATION_FILTER,
      search: 'K',
    });
  });

  it('meldet die gewählte Saison und behält den Suchbegriff', async () => {
    const { onFilterChange, user } = setup({ ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Saison' }), 'Frühling');

    expect(onFilterChange).toHaveBeenCalledWith(
      expect.objectContaining({ search: 'Kyoto', season: 'Frühling' }),
    );
  });

  it('bietet „Filter zurücksetzen“ nur bei aktivem Filter an', () => {
    setup();

    expect(screen.queryByRole('button', { name: 'Filter zurücksetzen' })).not.toBeInTheDocument();
  });

  it('setzt alle Filter zurück', async () => {
    const { onFilterChange, user } = setup({ ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' });

    await user.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }));

    expect(onFilterChange).toHaveBeenCalledWith(DEFAULT_DESTINATION_FILTER);
  });
});
```

</p>
</details>

## 24.3 Abfrage der Wishlist testen

In Aufgabe 22 waren vier der Fehler in einer einzigen Abfrage. Diese Tests hätten sie gefunden.

1. Erstellen Sie `src/services/wishlist-filter.spec.ts`. Ersetzen Sie `server-only`, `next/cache` und den Datenbank-Client:

   ```ts
   vi.mock('server-only', () => ({}));
   vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
   vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));
   ```

2. Testen Sie `getWishlistPage`:
   - Die Bedingung enthält die `userId` und gilt für alle drei Textfelder.
   - `%`, `_` und `O'Reilly` sind normaler Text.
   - Die Anzahl verwendet dieselbe Bedingung wie die Einträge.
   - Auf Seite 3 mit vier Einträgen je Seite werden acht Einträge übersprungen.
3. Kopieren Sie zur Gegenprobe den fehlerhaften `wishlist.service.ts` aus dem Lab-Ordner von Aufgabe 22 in Ihr Projekt und starten Sie die Tests. Stellen Sie danach Ihre Datei mit `git restore` wieder her.

**Akzeptanzkriterien**

- [ ] Mit Ihrem Service laufen alle Tests durch.
- [ ] Mit dem fehlerhaften Service schlagen mindestens drei Tests fehl.
- [ ] `git status` zeigt keine Änderung an `wishlist.service.ts`.
- [ ] `AGENTS.md` nennt jetzt auch `pnpm test`.

**Hinweise**

- `mockResults([], 0)` legt fest, was die nächsten beiden Abfragen liefern: keine Einträge und die Anzahl 0.
- `sqlOf(queries[0])` übersetzt die Bedingung der ersten Abfrage in SQL und Parameter.
- Rufen Sie `resetDb()` in `beforeEach` auf, damit sich die Tests nicht gegenseitig beeinflussen.
- Kein SQL läuft wirklich. Ob PostgreSQL die richtigen Zeilen findet, zeigt erst Aufgabe 25.
- Dokumentation: [vi.mock](https://vitest.dev/guide/mocking/modules)

<details>
<summary>Show solution</summary>
<p>

**/src/services/wishlist-filter.spec.ts**

```ts
/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import { getWishlistPage } from './wishlist.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */
const USER_ID = 7;

describe('getWishlistPage', () => {
  beforeEach(() => {
    resetDb();
    // Ergebnisse der beiden Abfragen: Einträge der Seite und Anzahl
    mockResults([], 0);
  });

  it('sucht nur in den Einträgen des Benutzers', async () => {
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' },
      { page: 1, pageSize: 4 },
    );

    const { sql, params } = sqlOf(queries[0]);
    // Die Bedingung mit user_id steht vor der Klammer mit den drei Textfeldern
    expect(sql).toMatch(/^\("wishlist"\."user_id" = \$1 and \(/);
    expect(params).toEqual([USER_ID, '%Kyoto%', '%Kyoto%', '%Kyoto%']);
  });

  it.each([
    ['%', String.raw`%\%%`],
    ['_', String.raw`%\_%`],
    ["O'Reilly", "%O'Reilly%"],
  ])('behandelt „%s“ als normalen Text', async (search, pattern) => {
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, search },
      { page: 1, pageSize: 4 },
    );

    expect(sqlOf(queries[0]).params).toContain(pattern);
  });

  it('zählt mit derselben Bedingung, mit der es die Einträge lädt', async () => {
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, season: 'Sommer' },
      { page: 1, pageSize: 4 },
    );

    const [condition] = queries[0].where.mock.lastCall ?? [];
    expect(db.$count).toHaveBeenCalledWith(expect.anything(), condition);
  });

  it('überspringt die Einträge der vorherigen Seiten', async () => {
    await getWishlistPage(USER_ID, DEFAULT_DESTINATION_FILTER, { page: 3, pageSize: 4 });

    expect(queries[0].limit).toHaveBeenCalledWith(4);
    expect(queries[0].offset).toHaveBeenCalledWith(8);
  });
});
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-23-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen origin/solution-24-suchkomponente-automatisiert-testen
```
