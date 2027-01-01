- [4. Ladezustände und Fehlerseiten implementieren](#4-ladezustände-und-fehlerseiten-implementieren)
  - [4.1 Ladezustand der Katalogseite](#41-ladezustand-der-katalogseite)
  - [4.2 Fehlerseite der Katalogseite](#42-fehlerseite-der-katalogseite)
  - [4.3 Seite für unbekannte Reiseziele](#43-seite-für-unbekannte-reiseziele)
  - [4.4 Detailseite in Abschnitten laden](#44-detailseite-in-abschnitten-laden)
  - [4.5 Globale Fehlerseiten (optional)](#45-globale-fehlerseiten-optional)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-4-ladezustaende-und-fehlerseiten-implementieren`

# 4. Ladezustände und Fehlerseiten implementieren

In dieser Aufgabe zeigen Sie an, dass Daten geladen werden, und fangen Fehler ab. Für die Katalogseite nutzen Sie die Dateien `loading.tsx` und `error.tsx`, auf der Detailseite setzen Sie `<Suspense>` und eine Error Boundary selbst.

**Ausgangslage**

- Katalogseite und Detailseiten sind fertig. Während des Ladens bleibt die alte Seite stehen, und bei einem Fehler erscheint die Standardseite von Next.js.
- Die Bausteine für die Anzeige liegen in `src/components/ui`: `LoadingState`, `ErrorState` und `NotFoundState`.
- Dort liegt auch `SectionErrorBoundary`. Die Komponente fängt Fehler in einem Abschnitt der Seite ab und bietet „Erneut versuchen“ an.

Neben diesem Aufgabenblatt liegt [similar-destinations.html](similar-destinations.html), die HTML-Vorlage für die ähnlichen Reiseziele in Teilaufgabe 4.4.

Die Daten kommen noch aus einer JSON-Datei und sind sofort da. Verzögerungen und Fehler lösen Sie deshalb künstlich aus. **Entfernen Sie diese Zeilen am Ende jeder Teilaufgabe wieder.**

## 4.1 Ladezustand der Katalogseite

1. Verzögern Sie die Katalogseite `src/app/(main)/destinations/(overview)/page.tsx`, bevor die Reiseziele geladen werden:

   ```ts
   await new Promise((resolve) => setTimeout(resolve, 1500));
   ```

2. Laden Sie `/destinations` neu und beobachten Sie, was der Browser in dieser Zeit zeigt.
3. Erstellen Sie `loading.tsx` im selben Ordner. Zeigen Sie darin `LoadingState` mit dem Text „Reiseziele werden geladen …“ an.
4. Laden Sie die Seite erneut und vergleichen Sie. Entfernen Sie danach die Verzögerung.

**Akzeptanzkriterien**

- [ ] Mit Verzögerung erscheint zuerst „Reiseziele werden geladen …“ und danach das Raster.
- [ ] Die Kopfzeile ist von Anfang an sichtbar.
- [ ] `loading.tsx` wird nirgends importiert.

**Hinweise**

- Übernehmen Sie das äußere Element `<section className="page-container py-10">` aus der Katalogseite. Der Hinweis steht dann an derselben Stelle wie später der Inhalt.
- Next.js legt `loading.tsx` als `<Suspense>` um `page.tsx`. Das Layout liegt außerhalb und bleibt stehen.
- Dank der Route Group `(overview)` gilt die Datei nur für die Katalogseite, nicht für die Detailseiten.
- Dokumentation: [loading.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/loading)

<details>
<summary>Show solution</summary>
<p>

**/src/app/(main)/destinations/(overview)/loading.tsx**

```tsx
/* Imports */
import { LoadingState } from '@/components/ui/LoadingState';

/* Component */
export default function DestinationsLoading() {
  /* Render */
  return (
    <section className="page-container py-10">
      <LoadingState message="Reiseziele werden geladen …" />
    </section>
  );
}
```

</p>
</details>

## 4.2 Fehlerseite der Katalogseite

1. Lösen Sie in der Katalogseite einen Fehler aus, der ungefähr bei jedem zweiten Aufruf auftritt:

   ```ts
   if (Math.random() < 0.5) throw new Error('Testfehler');
   ```

2. Erstellen Sie `error.tsx` im Ordner der Katalogseite. Zeigen Sie darin `ErrorState` mit einer verständlichen Meldung an.
3. Ein Klick auf „Erneut versuchen“ soll die Reiseziele neu vom Server laden. Verwenden Sie dafür `retry`.
4. Laden Sie die Seite so oft neu, bis der Fehler auftritt, und testen Sie den Button. Entfernen Sie danach den Testfehler.

**Akzeptanzkriterien**

- [ ] Tritt der Fehler auf, erscheint Ihre Meldung statt der Standardseite. Die Kopfzeile bleibt sichtbar.
- [ ] „Erneut versuchen“ zeigt nach einem oder mehreren Klicks wieder alle Reiseziele. Der Browser lädt dabei kein neues Dokument.
- [ ] Der Text „Testfehler“ steht nicht in Ihrer Meldung.

**Hinweise**

- `error.tsx` muss eine Client Component sein.
- Next.js übergibt `error`, `reset` und `retry` als Props. Den Typ `ErrorInfo` importieren Sie aus `next/error`.
- `reset()` setzt nur den Fehlerzustand zurück, `retry()` lädt zusätzlich die Daten neu.
- In der Entwicklung meldet Next.js den Fehler zusätzlich in einem eigenen Hinweis. Schließen Sie ihn, falls er Ihre Seite verdeckt.
- Dokumentation: [error.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/error)

<details>
<summary>Show solution</summary>
<p>

**/src/app/(main)/destinations/(overview)/error.tsx**

```tsx
'use client';

/* Imports */
// error: unknown, reset und retry; seit Next.js 16.3
import type { ErrorInfo } from 'next/error';

import { ErrorState } from '@/components/ui/ErrorState';

/* Component */
export default function DestinationsError({ retry }: ErrorInfo) {
  /* Render */
  return (
    <section className="page-container py-10">
      <ErrorState
        title="Reiseziele konnten nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        onRetry={retry}
      />
    </section>
  );
}
```

</p>
</details>

## 4.3 Seite für unbekannte Reiseziele

1. Öffnen Sie `/destinations/gibt-es-nicht`. Hier erscheint noch die 404-Seite von Next.js.
2. Erstellen Sie `not-found.tsx` im Ordner `src/app/(main)/destinations/[slug]`. Zeigen Sie darin `NotFoundState` mit der Überschrift „Reiseziel nicht gefunden“ und einem kurzen Erklärtext an.

**Akzeptanzkriterien**

- [ ] `/destinations/gibt-es-nicht` zeigt Ihre Seite mit Kopfzeile und dem Link „Zu allen Reisezielen“.
- [ ] Die Antwort hat weiterhin den Status 404.
- [ ] `/destinations/kyoto-jp` funktioniert unverändert.

**Hinweise**

- `notFound()` in `page.tsx` sucht die nächste `not-found.tsx` nach oben. An der Seite selbst ändern Sie nichts.
- `not-found.tsx` erhält keine Props. Der unbekannte Slug steht dort nicht zur Verfügung.
- Dokumentation: [not-found.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/not-found)

<details>
<summary>Show solution</summary>
<p>

**/src/app/(main)/destinations/[slug]/not-found.tsx**

```tsx
/* Imports */
import { NotFoundState } from '@/components/ui/NotFoundState';

/* Component */
export default function DestinationNotFound() {
  /* Render */
  return (
    <section className="page-container py-10">
      <NotFoundState
        title="Reiseziel nicht gefunden"
        description="Zu dieser Adresse gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert."
      />
    </section>
  );
}
```

</p>
</details>

## 4.4 Detailseite in Abschnitten laden

Die Detailseite bekommt den Abschnitt „Ähnliche Ziele“. Er lädt seine Daten selbst und hält den Rest der Seite nicht auf.

1. Ergänzen Sie in `src/services/destination.service.ts` die asynchrone Funktion `getDestinationsByIds(ids)`. Sie gibt die Reiseziele in der Reihenfolge der IDs zurück. Unbekannte IDs lässt sie weg.
2. Erstellen Sie `SimilarDestinations.tsx` im Ordner `_components` aus der HTML-Vorlage. Die Komponente ist asynchron, erhält nur die `ids` und lädt die Reiseziele selbst.
3. Zeigen Sie in `DestinationDetail` nach den Höhepunkten die Überschrift „Ähnliche Ziele“ und darunter `SimilarDestinations` an. Die IDs stehen in `details.similarDestinationIds`. Setzen Sie um die Komponente:
   - `<Suspense>` mit `LoadingState` als `fallback`
   - außen herum `SectionErrorBoundary` mit einer passenden Meldung
4. Verschieben Sie das Laden des Reiseziels von `page.tsx` nach `DestinationDetail`. Die Komponente erhält jetzt den `slug` statt des Reiseziels und ruft auch `notFound()` auf.
5. Setzen Sie in `page.tsx` um `DestinationDetail` ebenfalls `<Suspense>` und `SectionErrorBoundary`. Der Link „← Alle Reiseziele“ bleibt außerhalb.
6. Testen Sie beide Abschnitte. Verzögern Sie `DestinationDetail` um 1000 ms und `SimilarDestinations` um 3000 ms. Lösen Sie anschließend in `SimilarDestinations` den Testfehler aus 4.2 aus.

**Akzeptanzkriterien**

- [ ] Mit Verzögerung erscheinen nacheinander: der Link „← Alle Reiseziele“, das Reiseziel, die ähnlichen Ziele.
- [ ] `/destinations/lissabon-pt` zeigt drei ähnliche Ziele. Ein Klick öffnet die jeweilige Detailseite.
- [ ] Ein Fehler in `SimilarDestinations` ersetzt nur diesen Abschnitt. „Erneut versuchen“ lädt ihn neu.
- [ ] `/destinations/gibt-es-nicht` zeigt weiterhin Ihre Seite aus 4.3. Der Status ist jetzt 200, und Sie können erklären, warum.
- [ ] Alle Verzögerungen und Testfehler sind entfernt, und `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- `<Suspense>` wirkt nur auf Komponenten, die **darin** warten. Ein `await` in `page.tsx` hält die ganze Seite auf.
- Aus dem `<a>` der Vorlage wird ein `Link`.
- `flatMap` mit `?? []` lässt Einträge weg, die es nicht gibt.
- Die Fehlergrenze gehört nach außen, das `<Suspense>` nach innen. So ordnet auch Next.js `error.tsx` und `loading.tsx` an.
- Dokumentation: [Streaming](https://nextjs.org/docs/app/getting-started/fetching-data), [Suspense](https://react.dev/reference/react/Suspense)

<details>
<summary>Show solution</summary>
<p>

**/src/services/destination.service.ts** (ergänzen)

```ts
/**
 * Lädt mehrere Reiseziele, z. B. „Ähnliche Reiseziele“ der Detailseite.
 *
 * @param ids - IDs aus `details.similarDestinationIds`
 * @returns Gefundene Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
 */
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  const destinations = await getDestinations();
  return ids.flatMap((id) => destinations.find((destination) => destination.id === id) ?? []);
}
```

**/src/app/(main)/destinations/[slug]/_components/SimilarDestinations.tsx**

```tsx
/* Imports */
import Link from 'next/link';

import { getDestinationsByIds } from '@/services/destination.service';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Props */
export interface SimilarDestinationsProps {
  /** IDs aus `details.similarDestinationIds`. */
  ids: number[];
}

/* Component */
export async function SimilarDestinations({ ids }: SimilarDestinationsProps) {
  /* Daten */
  const destinations = await getDestinationsByIds(ids);

  /* Render */
  if (destinations.length === 0) return null;

  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <Link
            href={`/destinations/${destination.slug}`}
            className="focus-ring flex items-center gap-3.5 rounded-xl border border-line bg-white p-3 hover:shadow-md"
          >
            <span className="slot relative size-16 shrink-0 overflow-hidden rounded-lg">
              {/* Dekorativ: der Name steht direkt daneben */}
              <img
                src={destination.imageUrl}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            </span>
            <span>
              <span className="block font-display text-xl leading-tight">{destination.title}</span>
              <span className="block font-mono text-[12px] text-ink-soft">
                {formatDuration(destination.duration, destination.durationMax)} ·{' '}
                {formatPrice(destination.price, { from: true })}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx** (Ausschnitt)

Anfang der Datei bis zum `return`:

```tsx
/* Imports */
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { LoadingState } from '@/components/ui/LoadingState';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { getDestinationBySlug } from '@/services/destination.service';
import { formatCoordinates } from '@/utils/format-coordinates';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

import { MonthlyRatingChart } from './MonthlyRatingChart';
import { SimilarDestinations } from './SimilarDestinations';

/* Props */
export interface DestinationDetailProps {
  /** URL-Kennung des Reiseziels. */
  slug: string;
}

/* Component */
export async function DestinationDetail({ slug }: DestinationDetailProps) {
  /* Daten */
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  /* Derived Values */
  const { details } = destination;
```

Neuer Abschnitt nach der Liste der Höhepunkte:

```tsx
<h2 className="mt-10 font-display text-3xl">Ähnliche Ziele</h2>
<div className="mt-4">
  <SectionErrorBoundary title="Ähnliche Ziele konnten nicht geladen werden">
    <Suspense fallback={<LoadingState message="Ähnliche Ziele werden geladen …" />}>
      <SimilarDestinations ids={details.similarDestinationIds} />
    </Suspense>
  </SectionErrorBoundary>
</div>
```

**/src/app/(main)/destinations/[slug]/page.tsx**

```tsx
/* Imports */
import Link from 'next/link';
import { Suspense } from 'react';

import { LoadingState } from '@/components/ui/LoadingState';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';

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

  /* Render */
  return (
    <section className="page-container py-10">
      <Link
        href="/destinations"
        className="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
      >
        ← Alle Reiseziele
      </Link>

      <SectionErrorBoundary title="Reiseziel konnte nicht geladen werden">
        <Suspense fallback={<LoadingState message="Reiseziel wird geladen …" />}>
          <DestinationDetail slug={slug} />
        </Suspense>
      </SectionErrorBoundary>
    </section>
  );
}
```

**Warum Status 200?** Mit `<Suspense>` schickt der Server den ersten Teil der Seite sofort los, und mit ihm den Status. Dass es das Reiseziel nicht gibt, stellt er erst danach fest. Den Status kann er dann nicht mehr ändern. Next.js ergänzt stattdessen `<meta name="robots" content="noindex">`, damit Suchmaschinen die Seite nicht aufnehmen.

</p>
</details>

## 4.5 Globale Fehlerseiten (optional)

Zwei Fälle sind noch offen: unbekannte Adressen wie `/gibt-es-nicht` und Fehler im Root Layout selbst.

1. Erstellen Sie `src/app/not-found.tsx` für alle unbekannten Adressen. Die Datei liegt außerhalb der Route Group `(main)`. Binden Sie `AppHeader` deshalb selbst ein.
2. Erstellen Sie `src/app/global-error.tsx`. Die Datei ersetzt im Fehlerfall das Root Layout.
3. Testen Sie `global-error.tsx` mit einem Fehler in `src/app/layout.tsx`. Entfernen Sie ihn danach wieder.

**Akzeptanzkriterien**

- [ ] `/gibt-es-nicht` zeigt Ihre Seite mit Kopfzeile, die Antwort hat den Status 404.
- [ ] Bei einem Fehler im Root Layout erscheint Ihre Meldung mit den Farben des Travel Planners.

**Hinweise**

- `global-error.tsx` muss eine Client Component sein und eigene `<html>`- und `<body>`-Elemente enthalten.
- Auch die Styles des Root Layouts fehlen. Importieren Sie `globals.css` in der Datei selbst.
- Dokumentation: [global-error.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/error#global-error)

<details>
<summary>Show solution</summary>
<p>

**/src/app/not-found.tsx**

```tsx
/* Imports */
import { AppHeader } from '@/components/AppHeader';
import { NotFoundState } from '@/components/ui/NotFoundState';

/* Component */
export default function NotFound() {
  /* Render */
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Zum Inhalt springen
      </a>

      <AppHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="page-container py-10">
          {/* Der Pfad steht hier nicht zur Verfügung (not-found.tsx bekommt keine Props) */}
          <NotFoundState
            title="Seite nicht gefunden"
            description="Unter dieser Adresse gibt es keine Seite. Vielleicht hat sich die Adresse geändert."
          />
        </section>
      </main>
    </div>
  );
}
```

**/src/app/global-error.tsx**

```tsx
'use client';

/* Imports */
// error: unknown, reset und retry; seit Next.js 16.3
import type { ErrorInfo } from 'next/error';

import { ErrorState } from '@/components/ui/ErrorState';

import './globals.css';

/* Component */
export default function GlobalError({ retry }: ErrorInfo) {
  /* Render */
  return (
    <html lang="de">
      <body>
        <title>Fehler · Travel Planner</title>
        <main className="page-container py-16">
          <ErrorState
            title="Der Travel Planner ist momentan nicht verfügbar"
            message="Bitte versuche es in einem Moment noch einmal."
            onRetry={retry}
          />
        </main>
      </body>
    </html>
  );
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-3-detailseiten-fuer-reiseziele-erstellen origin/solution-4-ladezustaende-und-fehlerseiten-implementieren
```
