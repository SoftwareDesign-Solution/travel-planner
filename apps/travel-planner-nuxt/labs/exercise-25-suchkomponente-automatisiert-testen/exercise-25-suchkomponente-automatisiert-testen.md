- [25. Suchkomponente automatisiert testen](#25-suchkomponente-automatisiert-testen)
  - [25.1 Suchfunktion testen](#251-suchfunktion-testen)
  - [25.2 Filterleiste testen](#252-filterleiste-testen)
  - [25.3 Abfrage der Wishlist testen](#253-abfrage-der-wishlist-testen)

Bearbeitungszeit: 30 Minuten

The solution branch for the whole lab is `solution-25-suchkomponente-automatisiert-testen`

# 25. Suchkomponente automatisiert testen

In dieser Aufgabe sichern Sie die Suche mit automatisierten Tests ab. Sie testen eine Funktion, eine Komponente und die Datenbankabfrage der Wishlist, jeweils ohne Datenbank und ohne Browser.

**Ausgangslage**

- Vitest ist in `vitest.config.mts` mit zwei Projekten eingerichtet: Dateien mit der Endung `.nuxt.spec.ts` laufen in einer Nuxt-Umgebung, alle anderen `.spec.ts` in Node. `pnpm test` führt beide aus.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. `server/test/mock-db.ts` ersetzt in 25.3 den Datenbank-Client.

## 25.1 Suchfunktion testen

1. Erstellen Sie `app/utils/filter-destinations.spec.ts` und testen Sie `matchesSearch`:
   - Treffer in Titel, Land und Beschreibung
   - Groß- und Kleinschreibung
   - kein Treffer
   - Suchtext nur aus Leerzeichen
2. Testen Sie auch `matchesTags` mit zwei Tags.

**Akzeptanzkriterien**

- [ ] `pnpm test` läuft ohne Fehler durch.
- [ ] Ändern Sie zum Test in `matchesSearch` den Aufruf `includes` in `startsWith`, schlägt mindestens ein Test fehl. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- `describe`, `it`, `expect` und `vi` brauchen keinen Import, weil in der Konfiguration `globals: true` steht.
- Ein Test, der nie fehlschlägt, prüft nichts. Bauen Sie deshalb kurz einen Fehler ein.
- `pnpm exec vitest --watch` wiederholt die Tests nach jeder Änderung.
- Dokumentation: [Testen mit Nuxt](https://nuxt.com/docs/4.x/getting-started/testing), [Vitest](https://vitest.dev/guide/)

<details>
<summary>Show solution</summary>
<p>

**/app/utils/filter-destinations.spec.ts** (Ausschnitt; die Musterlösung testet auch Sortierung und Tag-Liste)

```ts
/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '#shared/schemas/destination-filter.schema';

import {
  collectTags,
  type FilterableDestination,
  filterDestinations,
  matchesSearch,
  matchesTags,
  sortDestinations,
} from './filter-destinations';

/* Constants */
const lissabon: FilterableDestination = {
  title: 'Lissabon',
  country: 'Portugal',
  description: 'Historische Straßenbahnen am Tejo.',
  season: 'Frühling',
  tags: ['Städtereise', 'Kultur', 'Meer'],
  price: 749,
};

const amalfi: FilterableDestination = {
  title: 'Amalfiküste',
  country: 'Italien',
  description: 'Küstenstraßen und Bergdörfer.',
  season: 'Sommer',
  tags: ['Strand', 'Roadtrip', 'Meer'],
  price: 1249,
};

const alpen: FilterableDestination = {
  title: 'Österreichische Alpen',
  country: 'Österreich',
  description: 'Berge und Seen.',
  season: 'Winter',
  tags: ['Natur', 'Kultur'],
  price: 999,
};

const all = [lissabon, amalfi, alpen];

describe('matchesSearch', () => {
  it('findet Treffer in Titel, Land und Beschreibung ohne Groß-/Kleinschreibung', () => {
    expect(matchesSearch(lissabon, 'LISS')).toBe(true);
    expect(matchesSearch(lissabon, 'portugal')).toBe(true);
    expect(matchesSearch(lissabon, 'tejo')).toBe(true);
    expect(matchesSearch(lissabon, 'Italien')).toBe(false);
  });

  it('passt bei leerem Suchtext immer', () => {
    expect(matchesSearch(lissabon, '   ')).toBe(true);
  });
});

describe('matchesTags', () => {
  it('verlangt alle gewählten Tags (UND)', () => {
    expect(matchesTags(lissabon, ['Kultur', 'Meer'])).toBe(true);
    expect(matchesTags(amalfi, ['Kultur', 'Meer'])).toBe(false);
  });
});
```

</p>
</details>

## 25.2 Filterleiste testen

Erstellen Sie `app/components/DestinationFilters.nuxt.spec.ts`. Katalog und Wishlist verwenden diese Filterleiste.

1. Eine Eingabe im Suchfeld meldet einen neuen Filter mit dem Suchtext.
2. Ein Klick auf einen Tag wählt ihn aus. Schon gewählte Tags bleiben erhalten.
3. Der Button für die Sortierrichtung kehrt sie um.

**Akzeptanzkriterien**

- [ ] Alle drei Fälle sind getestet.
- [ ] Die Tests suchen Elemente nach Typ oder Beschriftung, nicht nach CSS-Klassen.
- [ ] `pnpm test` läuft ohne Fehler durch.

**Hinweise**

- `mountSuspended` aus `@nuxt/test-utils/runtime` baut die Komponente in einer echten Nuxt-Umgebung auf, mit automatischen Importen und Router.
- Die Komponente verwendet `v-model`. Den neuen Wert meldet sie als Ereignis `update:modelValue`, `wrapper.emitted(…)` sammelt alle.
- Die Komponente merkt sich den Filter nicht selbst. Im Test ändert sich das Suchfeld deshalb nicht von allein.
- Dokumentation: [mountSuspended](https://nuxt.com/docs/4.x/getting-started/testing), [Vue Test Utils](https://test-utils.vuejs.org/guide/)

<details>
<summary>Show solution</summary>
<p>

**/app/components/DestinationFilters.nuxt.spec.ts**

```ts
/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '#shared/schemas/destination-filter.schema';

import DestinationFilters from './DestinationFilters.vue';

/* Helpers */

/** Montiert die Filter mit einem Ausgangsfilter und den Tags „Strand“ und „Kultur“. */
function mountFilters(filter: Partial<DestinationFilter> = {}) {
  return mountSuspended(DestinationFilters, {
    props: {
      modelValue: { ...DEFAULT_DESTINATION_FILTER, tags: [], ...filter },
      availableTags: ['Strand', 'Kultur'],
    },
  });
}

/** Letzter gemeldeter Filter. */
function lastFilter(wrapper: Awaited<ReturnType<typeof mountFilters>>): DestinationFilter {
  const events = wrapper.emitted<[DestinationFilter]>('update:modelValue') ?? [];
  return events.at(-1)![0];
}

describe('DestinationFilters', () => {
  it('meldet die Suche als neuen Filter', async () => {
    const wrapper = await mountFilters();

    await wrapper.get('input[type="search"]').setValue('see');

    expect(lastFilter(wrapper).search).toBe('see');
  });

  it('wählt Tags an und wieder ab', async () => {
    const wrapper = await mountFilters({ tags: ['Kultur'] });
    const chips = wrapper.findAll('[aria-label="Nach Tags filtern"] button');

    expect(chips[1]?.attributes('aria-pressed')).toBe('true');
    await chips[0]?.trigger('click');
    expect(lastFilter(wrapper).tags).toEqual(['Kultur', 'Strand']);
  });

  it('schaltet die Sortierrichtung um', async () => {
    const wrapper = await mountFilters();

    await wrapper.get('button[aria-label^="Sortierrichtung"]').trigger('click');

    expect(lastFilter(wrapper).sortDirection).not.toBe(DEFAULT_DESTINATION_FILTER.sortDirection);
  });
});
```

</p>
</details>

## 25.3 Abfrage der Wishlist testen

In Aufgabe 23 steckten mehrere Fehler in einer einzigen Abfrage. Diese Tests hätten sie gefunden.

1. Erstellen Sie `server/services/wishlist.service.spec.ts`. Ersetzen Sie darin den Datenbank-Client:

   ```ts
   vi.mock('../utils/db', () => import('../test/mock-db'));
   ```

2. Testen Sie `searchWishlist`:
   - Ohne Suchtext filtert die Bedingung nur nach der `userId`.
   - Mit Suchtext gilt sie für alle drei Textfelder. `%` ist darin normaler Text.
   - Auf Seite 3 mit vier Einträgen je Seite werden acht Einträge übersprungen.
   - Die Anzahl verwendet dieselbe Bedingung wie die Einträge.
3. Kopieren Sie zur Gegenprobe den fehlerhaften `wishlist.service.ts` aus dem Lab-Ordner von Aufgabe 23 in Ihr Projekt und starten Sie die Tests. Stellen Sie danach Ihre Datei mit `git restore server/services/wishlist.service.ts` wieder her.

**Akzeptanzkriterien**

- [ ] Mit Ihrem Service laufen alle Tests durch.
- [ ] Mit dem fehlerhaften Service schlagen mindestens zwei Tests fehl.
- [ ] `git status` zeigt keine Änderung an `wishlist.service.ts`.
- [ ] `AGENTS.md` nennt jetzt auch `pnpm test`.

**Hinweise**

- `mockResults([], 0)` legt fest, was die nächsten beiden Abfragen liefern: keine Einträge und die Anzahl 0.
- `sqlOf(queries[0])` übersetzt die Bedingung der ersten Abfrage in SQL und Parameter.
- Rufen Sie `resetDb()` in `beforeEach` auf, damit sich die Tests nicht gegenseitig beeinflussen.
- Kein SQL läuft wirklich. Ob PostgreSQL die richtigen Zeilen findet, zeigt erst Aufgabe 26.
- Dokumentation: [vi.mock](https://vitest.dev/guide/mocking/modules)

<details>
<summary>Show solution</summary>
<p>

**/server/services/wishlist.service.spec.ts**

```ts
/* Imports */
import { beforeEach, vi } from 'vitest';

import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';

import { wishlist } from '../db/drizzle/schemas/wishlist';
import { db, mockResults, queries, resetDb, sqlOf } from '../test/mock-db';
import { searchWishlist } from './wishlist.service';

/* Mocks */
vi.mock('../utils/db', () => import('../test/mock-db'));

/* Constants */
const USER_ID = 7;

beforeEach(() => {
  resetDb();
});

describe('searchWishlist', () => {
  const FILTER: DestinationFilter = {
    search: '',
    season: null,
    tags: [],
    sortField: 'title',
    sortDirection: 'asc',
  };
  const FIRST_PAGE = { page: 1, pageSize: 4 } as const;

  it('filtert ohne Suchtext nur nach dem Benutzer', async () => {
    mockResults([], 0);

    const { items, total } = await searchWishlist(USER_ID, FILTER, FIRST_PAGE);

    expect(items).toEqual([]);
    expect(total).toBe(0);
    expect(sqlOf(queries[0])).toEqual({
      sql: '"wishlist"."user_id" = $1',
      params: [USER_ID],
    });
  });

  it('sucht in Titel, Land und Beschreibung mit maskierten Platzhaltern', async () => {
    mockResults([], 0);
    await searchWishlist(USER_ID, { ...FILTER, search: ' 50% ' }, FIRST_PAGE);

    expect(sqlOf(queries[0])).toEqual({
      sql: '("wishlist"."user_id" = $1 and ("wishlist"."title" ilike $2 or "wishlist"."country" ilike $3 or "wishlist"."description" ilike $4))',
      params: [USER_ID, '%50\\%%', '%50\\%%', '%50\\%%'],
    });
  });

  it('lädt nur die Zeilen der Seite und zählt mit derselben Bedingung', async () => {
    mockResults([], 12);

    const { total } = await searchWishlist(USER_ID, FILTER, { page: 3, pageSize: 4 });

    expect(total).toBe(12);
    expect(queries[0].limit).toHaveBeenCalledWith(4);
    expect(queries[0].offset).toHaveBeenCalledWith(8);
    expect(db.$count).toHaveBeenCalledWith(wishlist, queries[0].where.mock.lastCall?.[0]);
  });
});
```

Die Musterlösung enthält im Branch zusätzlich Tests für die übrigen Services, Schemas, Hilfsfunktionen und Endpunkte.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-24-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen origin/solution-25-suchkomponente-automatisiert-testen
```
