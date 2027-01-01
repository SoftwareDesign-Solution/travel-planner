- [2. DestinationCard und DestinationGrid erstellen](#2-destinationcard-und-destinationgrid-erstellen)
  - [2.1 Karte und Raster erstellen](#21-karte-und-raster-erstellen)
  - [2.2 Reiseziele laden und anzeigen](#22-reiseziele-laden-und-anzeigen)
  - [2.3 Grenze zwischen Server und Client prüfen](#23-grenze-zwischen-server-und-client-prüfen)

Bearbeitungszeit: 40 Minuten

The solution branch for the whole lab is `solution-2-destinationcard-und-destinationgrid-erstellen`

# 2. DestinationCard und DestinationGrid erstellen

In dieser Aufgabe zeigen Sie die Reiseziele auf der Katalogseite an. Karte, Raster und Seite sind Server Components und kommen ohne JavaScript im Browser aus.

**Ausgangslage**

- Die Katalogseite `/destinations` aus Aufgabe 1 zeigt nur die Überschrift „Ziele entdecken“.
- Die Reiseziele liegen in `src/db/seed/destinations.json`, das passende Schema `destinationSchema` und der Typ `Destination` in `src/schemas/destination.schema.ts`.
- `formatPrice` und `formatDuration` finden Sie in `src/utils`, die Komponente `EmptyState` in `src/components/ui`. Dort liegen allgemeine Bausteine ohne Bezug zu Reisen.
- Es fehlen `DestinationCard`, `DestinationGrid` und der Service, der die Reiseziele lädt.

Die HTML-Vorlage der Karte liegt neben diesem Aufgabenblatt: [destination-card.html](destination-card.html). Die CSS-Klassen übernehmen Sie daraus, das Styling ist nicht Teil der Aufgabe.

## 2.1 Karte und Raster erstellen

1. Erstellen Sie `src/components/DestinationCard.tsx` aus der HTML-Vorlage. Die Komponente erhält das Reiseziel über die Prop `destination` und zeigt:
   - Bild mit `title` und `country` als Alternativtext, darauf die Saison
   - Titel und Land
   - Beschreibung
   - höchstens drei Tags; ohne Tags entfällt die Liste
   - Startpreis mit `formatPrice(price, { from: true })` und Dauer mit `formatDuration`
   - darunter den Inhalt der optionalen Prop `actions`, zum Beispiel einen Button
2. Beschreiben Sie die Prop mit einem eigenen Typ `DestinationCardItem`. Er enthält die Felder von `Destination`, die die Karte anzeigt, und die `id`, die das Raster als `key` braucht. Exportieren Sie ihn, das Raster verwendet ihn ebenfalls.
3. Erstellen Sie `src/components/DestinationGrid.tsx`. Die Komponente erhält die Reiseziele über die Prop `items` und gibt für jedes eine `DestinationCard` in einer Liste aus.
4. Ergänzen Sie im Raster die optionale Prop `renderActions`. Das ist eine Funktion, die für ein Reiseziel die Aktionen liefert. Übergeben Sie ihr Ergebnis als `actions` an die Karte.

**Akzeptanzkriterien**

- [ ] `DestinationCard.tsx` und `DestinationGrid.tsx` enthalten kein `'use client'`.
- [ ] `DestinationCardItem` enthält weder `slug` noch `details`.
- [ ] `actions` und `renderActions` sind optional.
- [ ] Als `key` dient die `id` des Reiseziels, nicht der Index.
- [ ] `pnpm typecheck` meldet keine Fehler.

Im Browser sehen Sie die Karten nach Teilaufgabe 2.2.

**Hinweise**

- In JSX heißt das Attribut `className` statt `class`.
- `Pick<Destination, 'title' | 'country'>` erzeugt einen Typ aus einzelnen Feldern.
- `actions` ist vom Typ `ReactNode`. Karte und Raster müssen dadurch nicht wissen, welche Aktionen es gibt. In Aufgabe 10 übergeben Sie hier den Wishlist-Button.
- `renderActions` soll das ganze Reiseziel erhalten, also auch `slug`, obwohl `DestinationCardItem` das Feld nicht enthält. Machen Sie `DestinationGrid` dafür generisch: `DestinationGrid<T extends DestinationCardItem>`. `T` ist dann der Typ der übergebenen Einträge, hier `Destination`.
- Klassen für das Raster: `grid gap-6 sm:grid-cols-2 lg:grid-cols-3`. Mit `grid` auf dem `<li>` sind alle Karten einer Reihe gleich hoch.
- ESLint empfiehlt `next/image` statt `<img>`. Darauf stellen Sie in Aufgabe 5 um.
- Dokumentation: [Server und Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components), [Listen rendern](https://react.dev/learn/rendering-lists)

<details>
<summary>Show solution</summary>
<p>

**/src/components/DestinationCard.tsx**

```tsx
/* Imports */
import type { ReactNode } from 'react';

import type { Destination } from '@/schemas/destination.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Interfaces / Types */

/** Felder eines Reiseziels für die Karte; `id` dient im Raster als `key`. */
export type DestinationCardItem = Pick<
  Destination,
  | 'country'
  | 'description'
  | 'duration'
  | 'durationMax'
  | 'id'
  | 'imageUrl'
  | 'price'
  | 'season'
  | 'tags'
  | 'title'
>;

/* Props */
export interface DestinationCardProps {
  /** Anzuzeigendes Reiseziel. */
  destination: DestinationCardItem;
  /** Aktionszeile, z. B. ein Button. */
  actions?: ReactNode;
  /** Maximale Anzahl angezeigter Tags. */
  maxTags?: number;
}

/* Component */
export function DestinationCard({ destination, actions, maxTags = 3 }: DestinationCardProps) {
  /* Derived Values */
  const { title, country, description, season, tags, price, duration, durationMax, imageUrl } =
    destination;

  /* Render */
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-lg">
      <div className="slot relative aspect-video">
        <img
          src={imageUrl}
          alt={`${title}, ${country}`}
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <span className="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
          {season}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-destination">
        <h3 className="font-display text-xl leading-tight">
          {title}
          <span className="text-ink-mute">, {country}</span>
        </h3>

        <p className="line-clamp-2 text-[13.5px] leading-relaxed text-ink-soft">{description}</p>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {tags.slice(0, maxTags).map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-auto flex gap-4 border-t border-line/60 pt-2.5 font-mono text-[12.5px] text-ink-soft">
          <span>{formatPrice(price, { from: true })}</span>
          <span>{formatDuration(duration, durationMax)}</span>
        </p>

        {actions}
      </div>
    </article>
  );
}
```

**/src/components/DestinationGrid.tsx**

```tsx
/* Imports */
import type { ReactNode } from 'react';

import { type DestinationCardItem, DestinationCard } from './DestinationCard';

/* Props */
export interface DestinationGridProps<T extends DestinationCardItem> {
  /** Anzuzeigende Reiseziele. */
  items: readonly T[];
  /** Aktionszeile je Karte. */
  renderActions?: (item: T) => ReactNode;
}

/* Component */
export function DestinationGrid<T extends DestinationCardItem>({
  items,
  renderActions,
}: DestinationGridProps<T>) {
  /* Render */
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id} className="grid">
          <DestinationCard destination={item} actions={renderActions?.(item)} />
        </li>
      ))}
    </ul>
  );
}
```

</p>
</details>

## 2.2 Reiseziele laden und anzeigen

1. Erstellen Sie den Service `src/services/destination.service.ts` mit der asynchronen Funktion `getDestinations()`:
   - Importieren Sie die Daten aus `src/db/seed/destinations.json`.
   - Prüfen Sie die Daten mit `destinationSchema` und geben Sie `Destination[]` zurück.
   - Stellen Sie mit `server-only` sicher, dass Client Components den Service nicht verwenden.
2. Laden Sie die Reiseziele direkt in der Katalogseite `src/app/(main)/destinations/(overview)/page.tsx` und zeigen Sie sie mit `DestinationGrid` an.
3. Ist der Katalog leer, zeigen Sie stattdessen `EmptyState` an.

**Akzeptanzkriterien**

- [ ] `/destinations` zeigt alle 12 Reiseziele aus der JSON-Datei genau einmal.
- [ ] Die Seite lädt die Daten ohne `useEffect` und ohne `fetch`.
- [ ] Der Seitenquelltext im Browser enthält bereits die Titel der Reiseziele.
- [ ] Mit `renderActions={(destination) => <p>{destination.slug}</p>}` erscheint in jeder Karte unten die URL-Kennung. Entfernen Sie die Prop danach wieder.
- [ ] Mit einem leeren Array statt der Daten erscheint der Hinweis aus `EmptyState`. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- Server Components dürfen `async` sein. Sie können `getDestinations()` also direkt mit `await` aufrufen.
- `destinationSchema.array()` beschreibt eine Liste von Reisezielen.
- Die JSON-Datei ist nur der Anfang: In Aufgabe 8 ersetzen Sie sie durch die Datenbank. An Karte und Raster ändert sich dabei nichts.
- Dokumentation: [Daten laden](https://nextjs.org/docs/app/getting-started/fetching-data), [server-only](https://nextjs.org/docs/app/getting-started/server-and-client-components#preventing-environment-poisoning)

<details>
<summary>Show solution</summary>
<p>

**/src/services/destination.service.ts**

```ts
/* Imports */
import 'server-only';

import data from '@/db/seed/destinations.json';
import { type Destination, destinationSchema } from '@/schemas/destination.schema';

/* Functions */

/** Lädt alle Reiseziele. */
export async function getDestinations(): Promise<Destination[]> {
  return destinationSchema.array().parse(data);
}
```

**/src/app/(main)/destinations/(overview)/page.tsx**

```tsx
/* Imports */
import { DestinationGrid } from '@/components/DestinationGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { getDestinations } from '@/services/destination.service';

/* Component */
export default async function DestinationsPage() {
  /* Daten */
  const destinations = await getDestinations();

  /* Render */
  return (
    <section className="page-container py-10">
      <h1 className="mb-8 font-display text-4xl">Ziele entdecken</h1>

      {destinations.length === 0 ? (
        <EmptyState
          title="Noch keine Reiseziele"
          description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
        />
      ) : (
        <DestinationGrid items={destinations} />
      )}
    </section>
  );
}
```

</p>
</details>

## 2.3 Grenze zwischen Server und Client prüfen

In dieser Teilaufgabe lösen Sie zwei Fehler bewusst aus. Machen Sie jede Änderung danach rückgängig.

1. Verwenden Sie in `DestinationCard` den Hook `useState`, zum Beispiel für einen Schalter „Mehr anzeigen“. Lesen Sie die Fehlermeldung im Browser.
2. Entfernen Sie den Hook wieder. Ergänzen Sie dann in der Katalogseite `'use client'` als erste Zeile. Lesen Sie auch diese Fehlermeldung.

**Akzeptanzkriterien**

- [ ] Sie können erklären, warum `useState` in einer Server Component nicht funktioniert und was `'use client'` daran ändert.
- [ ] Sie können erklären, welche Zeile verhindert, dass der Service in den Browser gelangt.
- [ ] Danach zeigt `/destinations` wieder alle Reiseziele, und `git diff` enthält keine der beiden Änderungen.

**Hinweise**

- Eine Client Component haben Sie schon im Einsatz: `src/components/ui/NavLink.tsx` in der Kopfzeile benötigt `usePathname`.
- Dokumentation: [`'use client'`](https://nextjs.org/docs/app/api-reference/directives/use-client)

<details>
<summary>Show solution</summary>
<p>

- **`useState`:** Server Components laufen nur auf dem Server und werden dort einmal gerendert. Zustand und Klicks gibt es erst im Browser. `'use client'` am Anfang der Datei macht aus der Karte eine Client Component; ihr Code wird dann an den Browser ausgeliefert. Besser ist es, nur den kleinen interaktiven Teil als eigene Client Component auszulagern.
- **`'use client'` in der Seite:** Alles, was die Seite importiert, gehört dann zum Code für den Browser, auch der Service. `import 'server-only'` lässt das nicht zu und bricht ab.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-1-grundstruktur-des-travel-planners-erstellen origin/solution-2-destinationcard-und-destinationgrid-erstellen
```
