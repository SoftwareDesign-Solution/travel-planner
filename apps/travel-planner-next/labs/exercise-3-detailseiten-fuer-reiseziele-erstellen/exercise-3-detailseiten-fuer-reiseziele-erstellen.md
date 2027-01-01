- [3. Detailseiten für Reiseziele erstellen](#3-detailseiten-für-reiseziele-erstellen)
  - [3.1 Detailroute anlegen](#31-detailroute-anlegen)
  - [3.2 Filter verknüpfen](#32-filter-verknüpfen)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-3-detailseiten-fuer-reiseziele-erstellen`

# 3. Detailseiten für Reiseziele erstellen

In dieser Aufgabe bekommt jedes Reiseziel eine eigene Seite mit eigener Adresse. Danach verknüpfen Sie die Filterleiste mit der Katalogseite: Der Filter steht in der Adresse, gefiltert wird auf dem Server.

**Ausgangslage**

- Die Katalogseite `/destinations` zeigt alle Reiseziele als Karten. Die Karten führen noch nirgendwohin.
- Jedes Reiseziel hat einen eindeutigen `slug`, zum Beispiel `lissabon-pt`. Die Angaben für die Detailseite stehen in `details`.
- `formatPrice`, `formatDuration` und `formatCoordinates` finden Sie in `src/utils`.
- Die Filterleiste ist fertig, wird aber noch nicht verwendet:
  - `UrlDestinationFilters` in `src/components` zeigt den Filter an und schreibt Änderungen in die Adresse.
  - `parseFilterParams` in `src/utils/destination-filter-params.ts` liest den Filter aus den Suchparametern.
  - `filterDestinations` und `collectTags` in `src/utils/filter-destinations.ts` filtern die Reiseziele und sammeln die Tags.

Neben diesem Aufgabenblatt liegen:

- [destination-detail.html](destination-detail.html): die HTML-Vorlage der Detailseite. Die CSS-Klassen übernehmen Sie daraus, das Styling ist nicht Teil der Aufgabe.
- `files/`: die fertige Komponente `MonthlyRatingChart`, das Diagramm zur besten Reisezeit.

## 3.1 Detailroute anlegen

1. Kopieren Sie den Inhalt von `files/` in Ihr Projekt. `MonthlyRatingChart.tsx` liegt danach in `src/app/(main)/destinations/[slug]/_components/`.
2. Ergänzen Sie in `src/services/destination.service.ts` die asynchrone Funktion `getDestinationBySlug(slug)`. Sie gibt das passende Reiseziel zurück oder `null`, wenn es keines gibt.
3. Erstellen Sie `DestinationDetail.tsx` im Ordner `_components` aus der HTML-Vorlage. Die Komponente erhält das Reiseziel über die Prop `destination`. Tags, Höhepunkte und Kosten geben Sie als Listen aus.
4. Erstellen Sie die Seite `src/app/(main)/destinations/[slug]/page.tsx`:
   - Lesen Sie den `slug` aus `params` und laden Sie das Reiseziel.
   - Gibt es das Reiseziel nicht, rufen Sie `notFound()` auf.
   - Zeigen Sie einen Link „← Alle Reiseziele“ zur Katalogseite und darunter `DestinationDetail` an.
5. Verlinken Sie die Karten:
   - `DestinationCard` erhält die optionale Prop `href`. Ist sie gesetzt, wird der Titel zum `Link`, sonst bleibt er Text.
   - `DestinationGrid` erhält die optionale Funktion `getHref`, die für ein Reiseziel die Adresse liefert. Übergeben Sie ihr Ergebnis als `href` an die Karte.
   - Die Katalogseite übergibt `getHref` mit der Adresse der Detailseite.

**Akzeptanzkriterien**

- [ ] Ein Klick auf den Titel „Lissabon, Portugal“ öffnet `/destinations/lissabon-pt`. Der Browser lädt dabei kein neues Dokument.
- [ ] `/destinations/kyoto-jp` zeigt auch bei direktem Aufruf „Kyoto, Japan“ mit drei Höhepunkten.
- [ ] `/destinations/gibt-es-nicht` zeigt eine 404-Seite, und die Antwort hat den Status 404.
- [ ] „← Alle Reiseziele“ führt zurück zum Katalog.
- [ ] `page.tsx`, `DestinationDetail.tsx`, `DestinationCard.tsx` und `DestinationGrid.tsx` enthalten kein `'use client'`.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- `params` ist ein Promise: `const { slug } = await params;`
- Ordner mit einem Unterstrich am Anfang wie `_components` sind privat. Next.js legt für sie keine Route an.
- `find()` gibt `undefined` zurück, wenn nichts passt. Mit `?? null` wird daraus `null`.
- Ob der Browser ein neues Dokument lädt, sehen Sie in den Entwicklertools unter „Netzwerk“ mit dem Filter „Dokument“. Dort steht auch der Status 404.
- Die 404-Seite kommt vorerst von Next.js. Eine eigene erstellen Sie in Aufgabe 4.
- Dokumentation: [Dynamische Routen](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes), [Link](https://nextjs.org/docs/app/api-reference/components/link), [notFound](https://nextjs.org/docs/app/api-reference/functions/not-found)

<details>
<summary>Show solution</summary>
<p>

**/src/services/destination.service.ts** (ergänzen)

```ts
/**
 * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  const destinations = await getDestinations();
  return destinations.find((destination) => destination.slug === slug) ?? null;
}
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx**

```tsx
/* Imports */
import type { Destination } from '@/schemas/destination.schema';

import { formatCoordinates } from '@/utils/format-coordinates';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

import { MonthlyRatingChart } from './MonthlyRatingChart';

/* Props */
export interface DestinationDetailProps {
  /** Anzuzeigendes Reiseziel. */
  destination: Destination;
}

/* Component */
export function DestinationDetail({ destination }: DestinationDetailProps) {
  /* Derived Values */
  const { details } = destination;

  /* Render */
  return (
    <article>
      <div className="slot relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
        <img
          src={destination.imageUrl}
          alt={`${destination.title}, ${destination.country}`}
          className="absolute inset-0 size-full object-cover"
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <ul className="flex flex-wrap items-center gap-1.5" aria-label="Saison und Tags">
            <li className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
              {destination.season}
            </li>
            {destination.tags.map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>

          <h1 className="mt-3 font-display text-5xl leading-tight">
            {destination.title}, {destination.country}
          </h1>
          <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
            {destination.description}
          </p>

          <dl className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-4">
            {[
              ['Beste Saison', destination.season],
              ['Dauer', formatDuration(destination.duration, destination.durationMax)],
              ['Flugzeit', details.flightTime],
              ['Sprache', details.language],
            ].map(([label, value]) => (
              <div key={label} className="border-line px-4 py-3.5 not-last:border-r">
                <dt className="label-cap">{label}</dt>
                <dd className="mt-1 font-display text-xl">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 font-display text-3xl">Beste Reisezeit</h2>
          <div className="mt-4">
            <MonthlyRatingChart ratings={details.monthlyRatings} />
          </div>

          <h2 className="mt-10 font-display text-3xl">Höhepunkte</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {details.highlights.map((highlight) => (
              <li
                key={highlight.title}
                className="overflow-hidden rounded-xl border border-line bg-white"
              >
                <div className="slot relative aspect-[4/3]">
                  <img
                    src={highlight.imageUrl}
                    alt={highlight.title}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-[15px] font-semibold">{highlight.title}</h3>
                  <p className="mt-1 text-[13.5px] text-ink-soft">{highlight.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="flex h-fit flex-col gap-4">
          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="label-cap">Richtwert pro Person</h2>
            <p className="mt-1 font-display text-4xl">
              {formatPrice(destination.price, { from: true })}
            </p>
            <p className="mt-1 text-[13.5px] text-ink-soft">{details.priceDescription}</p>

            <dl className="mt-5 space-y-2.5 border-t border-line/60 pt-5 text-[13.5px]">
              {details.costs.map((cost) => (
                <div key={cost.label} className="flex justify-between gap-4">
                  <dt className="text-ink-soft">{cost.label}</dt>
                  <dd className="font-mono">{cost.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="overflow-hidden rounded-xl border border-line bg-white">
            <h2 className="sr-only">Lage</h2>
            <div className="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
              Karte – Lage {destination.title}
            </div>
            <p className="px-4 py-3 font-mono text-[13px]">
              {formatCoordinates(details.coordinates)}
            </p>
          </section>
        </aside>
      </div>
    </article>
  );
}
```

**/src/app/(main)/destinations/[slug]/page.tsx**

```tsx
/* Imports */
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getDestinationBySlug } from '@/services/destination.service';

import { DestinationDetail } from './_components/DestinationDetail';

/* Props */
interface DestinationDetailPageProps {
  /** Parameter der dynamischen Route; seit Next.js 15 als Promise. */
  params: Promise<{ slug: string }>;
}

/* Component */
export default async function DestinationDetailPage({ params }: DestinationDetailPageProps) {
  /* Daten */
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  /* Render */
  return (
    <section className="page-container py-10">
      <Link
        href="/destinations"
        className="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
      >
        ← Alle Reiseziele
      </Link>

      <DestinationDetail destination={destination} />
    </section>
  );
}
```

**/src/components/DestinationCard.tsx** (Ausschnitt)

```tsx
import Link from 'next/link';

export interface DestinationCardProps {
  // …
  /** Ziel des Titel-Links; ohne Angabe ist der Titel Text. */
  href?: string;
}
```

`href` ergänzen Sie auch bei den Parametern der Komponente. Den Titel ersetzen Sie durch:

```tsx
<h3 className="font-display text-xl leading-tight">
  {href ? (
    <Link
      href={href}
      className="focus-ring rounded hover:underline hover:decoration-line hover:underline-offset-4"
    >
      {heading}
    </Link>
  ) : (
    heading
  )}
</h3>
```

`heading` steht vor dem `return`, damit Titel und Land nur einmal vorkommen:

```tsx
const heading = (
  <>
    {title}
    <span className="text-ink-mute">, {country}</span>
  </>
);
```

**/src/components/DestinationGrid.tsx** (Ausschnitt)

```tsx
export interface DestinationGridProps<T extends DestinationCardItem> {
  // …
  /** Ziel des Titel-Links; ohne Rückgabe ist der Titel Text. */
  getHref?: (item: T) => string | undefined;
}
```

```tsx
<DestinationCard
  destination={item}
  href={getHref?.(item)}
  actions={renderActions?.(item)}
/>
```

**/src/app/(main)/destinations/(overview)/page.tsx** (Ausschnitt)

```tsx
<DestinationGrid
  items={destinations}
  getHref={(destination) => `/destinations/${destination.slug}`}
/>
```

</p>
</details>

## 3.2 Filter verknüpfen

1. Lesen Sie in der Katalogseite die Suchparameter aus der Prop `searchParams` und wandeln Sie sie mit `parseFilterParams` in einen Filter um.
2. Filtern Sie die Reiseziele mit `filterDestinations`.
3. Zeigen Sie über dem Raster `UrlDestinationFilters` an. Die Komponente erhält den aktuellen Filter und die auswählbaren Tags. Sammeln Sie die Tags mit `collectTags` aus **allen** Reisezielen, nicht nur aus den gefilterten.
4. Passt kein Reiseziel zum Filter, zeigen Sie `EmptyState` mit einem Link „Filter zurücksetzen“ an. Die Filterleiste bleibt dabei sichtbar.

**Akzeptanzkriterien**

- [ ] Die Suche nach „portugal“ zeigt nur Lissabon. In der Adresse steht `?search=portugal`.
- [ ] Nach dem Neuladen sind Suchbegriff und Ergebnis unverändert.
- [ ] `/destinations?tags=Strand&season=Sommer` zeigt drei Reiseziele. Alle Tags bleiben auswählbar.
- [ ] `/destinations?search=xyz` zeigt den Hinweis aus `EmptyState`. Der Link „Filter zurücksetzen“ zeigt wieder alle 12 Reiseziele.
- [ ] `/destinations?season=Quatsch` führt nicht zu einem Fehler, sondern zeigt alle Reiseziele.
- [ ] Die Katalogseite enthält kein `'use client'`.

**Hinweise**

- `searchParams` ist wie `params` ein Promise. Den passenden Typ `SearchParamsRecord` finden Sie in `destination-filter-params.ts`.
- Reiseziele und Suchparameter hängen nicht voneinander ab. Mit `Promise.all` warten Sie auf beide gleichzeitig.
- Ohne Filter sind die Reiseziele jetzt nach Name sortiert. Das ist die Voreinstellung der Filterleiste.
- Sehen Sie sich `UrlDestinationFilters.tsx` an: Dort arbeiten `useRouter`, `usePathname` und `useSearchParams` zusammen. `router.replace` ändert die Adresse, und Next.js rendert die Seite auf dem Server neu.
- Dokumentation: [`page.tsx` mit `searchParams`](https://nextjs.org/docs/app/api-reference/file-conventions/page), [useRouter](https://nextjs.org/docs/app/api-reference/functions/use-router)

<details>
<summary>Show solution</summary>
<p>

**/src/app/(main)/destinations/(overview)/page.tsx**

```tsx
/* Imports */
import Link from 'next/link';

import { DestinationGrid } from '@/components/DestinationGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { getDestinations } from '@/services/destination.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { collectTags, filterDestinations } from '@/utils/filter-destinations';

/* Props */
interface DestinationsPageProps {
  /** Suchparameter der Adresse; seit Next.js 15 als Promise. */
  searchParams: Promise<SearchParamsRecord>;
}

/* Component */
export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  /* Daten */
  const [destinations, params] = await Promise.all([getDestinations(), searchParams]);

  /* Derived Values */
  const filter = parseFilterParams(params);
  const visibleDestinations = filterDestinations(destinations, filter);
  // Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
  const availableTags = collectTags(destinations);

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
        <>
          <UrlDestinationFilters filter={filter} availableTags={availableTags} />

          {visibleDestinations.length === 0 ? (
            <EmptyState
              title="Keine passenden Reiseziele"
              description="Ändere die Suche oder setze die Filter zurück."
              action={
                <Link href="/destinations" className="btn-primary inline-block">
                  Filter zurücksetzen
                </Link>
              }
            />
          ) : (
            <DestinationGrid
              items={visibleDestinations}
              getHref={(destination) => `/destinations/${destination.slug}`}
            />
          )}
        </>
      )}
    </section>
  );
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-2-destinationcard-und-destinationgrid-erstellen origin/solution-3-detailseiten-fuer-reiseziele-erstellen
```
