- [5. Reiseziel-Detailseiten für Suchmaschinen optimieren](#5-reiseziel-detailseiten-für-suchmaschinen-optimieren)
  - [5.1 Titel und Beschreibung setzen](#51-titel-und-beschreibung-setzen)
  - [5.2 Vorschaukarte mit Open Graph](#52-vorschaukarte-mit-open-graph)
  - [5.3 Bilder mit next/image optimieren](#53-bilder-mit-nextimage-optimieren)

Bearbeitungszeit: 40 Minuten

The solution branch for the whole lab is `solution-5-reiseziel-detailseiten-fuer-suchmaschinen-optimieren`

# 5. Reiseziel-Detailseiten für Suchmaschinen optimieren

In dieser Aufgabe bekommt jede Seite einen eigenen Titel und eine eigene Beschreibung. Geteilte Links zeigen eine Vorschaukarte, und die Bilder werden in passender Größe geladen.

**Ausgangslage**

- Im Browser-Tab steht auf jeder Seite nur „Travel Planner“. Der Titel kommt aus `metadata` in `src/app/layout.tsx`.
- Titel, Land, Beschreibung und Bild stehen in den Daten jedes Reiseziels.
- Alle Bilder sind einfache `<img>`-Elemente. Der Browser lädt sie auch auf dem Handy in voller Größe.

## 5.1 Titel und Beschreibung setzen

1. Ersetzen Sie im Root Layout `src/app/layout.tsx` den festen Titel durch eine Vorlage:
   - Seiten ohne eigenen Titel heißen „Travel Planner“.
   - Seiten mit eigenem Titel heißen zum Beispiel „Ziele entdecken · Travel Planner“.
   - Ergänzen Sie außerdem eine Beschreibung der Anwendung.
2. Geben Sie der Katalogseite den Titel „Ziele entdecken“.
3. Ergänzen Sie in `src/app/(main)/destinations/[slug]/page.tsx` die Funktion `generateMetadata`:
   - Titel ist „Kyoto, Japan“, also Name und Land. Die Beschreibung ist die des Reiseziels.
   - Gibt es das Reiseziel nicht, ist der Titel „Reiseziel nicht gefunden“.
4. Seite und Metadaten laden jetzt dasselbe Reiseziel. Sorgen Sie dafür, dass es je Anfrage nur einmal geladen wird: Legen Sie in `src/app/(main)/destinations/[slug]/_lib/get-destination.ts` die Funktion `getDestination` an. Sie umschließt `getDestinationBySlug` mit `cache` aus React. Verwenden Sie `getDestination` in `generateMetadata` und in `DestinationDetail`.

**Akzeptanzkriterien**

- [ ] `/destinations` hat den Titel „Ziele entdecken · Travel Planner“.
- [ ] `/destinations/kyoto-jp` hat den Titel „Kyoto, Japan · Travel Planner“. `<meta name="description">` enthält die Beschreibung von Kyoto.
- [ ] `/destinations/gibt-es-nicht` hat den Titel „Reiseziel nicht gefunden · Travel Planner“.
- [ ] Ein `console.log` in `getDestinationBySlug` erscheint beim Neuladen einer Detailseite nur einmal im Terminal. Entfernen Sie es danach wieder.

**Hinweise**

- Den Typ `Metadata` importieren Sie aus `next`.
- `generateMetadata` erhält dieselben Props wie die Seite, also auch `params` als Promise.
- Die Vorlage im Root Layout gilt nur für untergeordnete Seiten. `default` ist dabei Pflicht.
- `cache` merkt sich das Ergebnis nur für die Dauer einer Anfrage. Das Zwischenspeichern über mehrere Anfragen ist Thema von Aufgabe 12.
- Die Metadaten sehen Sie in den Entwicklertools unter „Elemente“ im `<head>`.
- Haben Sie in Aufgabe 4.5 `src/app/not-found.tsx` erstellt? Dann geben Sie auch dieser Seite einen Titel.
- Dokumentation: [generateMetadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [cache](https://react.dev/reference/react/cache)

<details>
<summary>Show solution</summary>
<p>

**/src/app/layout.tsx** (Ausschnitt)

```tsx
/* Metadata */
export const metadata: Metadata = {
  title: {
    default: 'Travel Planner',
    template: '%s · Travel Planner',
  },
  description: 'Reiseziele entdecken und auf der eigenen Wishlist sammeln.',
};
```

**/src/app/(main)/destinations/(overview)/page.tsx** (ergänzen)

```tsx
import type { Metadata } from 'next';

/* Metadata */
export const metadata: Metadata = {
  title: 'Ziele entdecken',
};
```

**/src/app/(main)/destinations/[slug]/_lib/get-destination.ts**

```ts
/* Imports */
import { cache } from 'react';

import { getDestinationBySlug } from '@/services/destination.service';

/* Functions */

/** Reiseziel anhand des Slugs; `null`, wenn es keins gibt. */
export const getDestination = cache(getDestinationBySlug);
```

**/src/app/(main)/destinations/[slug]/page.tsx** (ergänzen)

```tsx
import type { Metadata } from 'next';

import { getDestination } from './_lib/get-destination';

/* Metadata */
export async function generateMetadata({ params }: DestinationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestination(slug);
  if (!destination) return { title: 'Reiseziel nicht gefunden' };

  const title = `${destination.title}, ${destination.country}`;
  return {
    title,
    description: destination.description,
  };
}
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx** (Ausschnitt)

Der Import von `getDestinationBySlug` entfällt.

```tsx
import { getDestination } from '../_lib/get-destination';
```

```tsx
const destination = await getDestination(slug);
```

**/src/app/not-found.tsx** (ergänzen, falls vorhanden)

```tsx
import type { Metadata } from 'next';

/* Metadata */
export const metadata: Metadata = {
  title: 'Seite nicht gefunden',
};
```

</p>
</details>

## 5.2 Vorschaukarte mit Open Graph

Teilt jemand einen Link in einem Messenger oder sozialen Netzwerk, bestimmen die Open-Graph-Angaben Titel, Text und Bild der Vorschau.

1. Ergänzen Sie im Root Layout:
   - `metadataBase` mit der Adresse Ihres Entwicklungsservers
   - `openGraph` mit `siteName`, `locale` und `type` für alle Seiten
2. Ergänzen Sie in `generateMetadata` der Detailseite ein eigenes `openGraph` mit Titel, Beschreibung, Adresse und Bild des Reiseziels.

**Akzeptanzkriterien**

- [ ] Auf `/destinations/kyoto-jp` steht in `og:title` „Kyoto, Japan“, und `og:image` enthält das Bild von Kyoto.
- [ ] `og:url` ist eine vollständige Adresse, zum Beispiel `http://localhost:3000/destinations/kyoto-jp`.
- [ ] `og:site_name` ist auf der Katalogseite **und** auf der Detailseite vorhanden.

**Hinweise**

- Mit `metadataBase` macht Next.js aus relativen Adressen vollständige. `url: '/destinations/kyoto-jp'` genügt also.
- `openGraph` wird nicht zusammengeführt. Setzt eine Seite es selbst, ersetzt es die Angaben aus dem Root Layout vollständig.
- Die Adresse `http://localhost:3000` ist nur für die Entwicklung richtig. Beim Deployment in Aufgabe 28 ersetzen Sie sie durch die öffentliche Adresse.
- Dokumentation: [openGraph](https://nextjs.org/docs/app/api-reference/functions/generate-metadata#opengraph)

<details>
<summary>Show solution</summary>
<p>

**/src/app/layout.tsx** (in `metadata` ergänzen)

```tsx
// Basis für relative URLs, z. B. in openGraph
metadataBase: new URL('http://localhost:3000'),
// Gilt für Seiten ohne eigenes openGraph; ein openGraph der Seite ersetzt es vollständig
openGraph: {
  siteName: 'Travel Planner',
  locale: 'de_DE',
  type: 'website',
},
```

**/src/app/(main)/destinations/[slug]/page.tsx** (im Rückgabewert von `generateMetadata` ergänzen)

```tsx
// Ersetzt das openGraph des Root Layouts vollständig, daher siteName und locale noch einmal
openGraph: {
  title,
  description: destination.description,
  url: `/destinations/${slug}`,
  siteName: 'Travel Planner',
  locale: 'de_DE',
  type: 'website',
  images: [{ url: destination.imageUrl, alt: destination.title }],
},
```

</p>
</details>

## 5.3 Bilder mit next/image optimieren

1. Ersetzen Sie in `DestinationCard` das `<img>` durch `Image` aus `next/image`. Laden Sie die Katalogseite und lesen Sie die Fehlermeldung.
2. Geben Sie in `next.config.js` die beiden Adressen frei, von denen die Bilder kommen: `images.unsplash.com` und `loremflickr.com`.
3. Ersetzen Sie auch die übrigen Bilder: das große Bild und die Höhepunkte in `DestinationDetail` sowie die Vorschaubilder in `SimilarDestinations`.
4. Geben Sie bei jedem Bild mit `sizes` an, wie breit es dargestellt wird.
5. Bilder, die ohne Scrollen sichtbar sind, sollen sofort laden, alle anderen erst beim Scrollen:
   - Das große Bild der Detailseite lädt sofort.
   - `DestinationCard` erhält dafür die optionale Prop `eager`. `DestinationGrid` setzt sie für die ersten drei Karten.

**Akzeptanzkriterien**

- [ ] Im Projekt gibt es kein `<img>` mehr.
- [ ] In den Entwicklertools beginnen die Bildadressen unter „Netzwerk“ mit `/_next/image`.
- [ ] Bei schmalem Fenster lädt der Browser nach dem Neuladen kleinere Bilder als bei breitem.
- [ ] Auf der Katalogseite haben genau drei Bilder `loading="eager"`.
- [ ] Alle Karten und Bilder sehen aus wie vorher.

**Hinweise**

- Breite und Höhe der Bilder sind nicht bekannt. Mit `fill` füllt das Bild sein Elternelement. Dieses braucht dafür `relative`, das ist in den Vorlagen schon enthalten.
- `fill` ersetzt die Klassen `absolute inset-0 size-full`. Nur `object-cover` bleibt.
- `sizes="(min-width: 640px) 33vw, 100vw"` bedeutet: ab 640 Pixeln ein Drittel der Fensterbreite, darunter die volle Breite.
- Next.js lädt Bilder nur von freigegebenen Adressen. Sonst könnte jeder beliebige Bilder über Ihren Server verkleinern lassen.
- `loading="eager"` lädt sofort. Die frühere Prop `priority` ist seit Next.js 16 veraltet.
- Dokumentation: [Image](https://nextjs.org/docs/app/api-reference/components/image)

<details>
<summary>Show solution</summary>
<p>

**/next.config.js** (in `nextConfig` ergänzen)

```js
images: {
  // next/image lädt externe Bilder nur von freigegebenen Hosts (Schutz davor, dass
  // beliebige Adressen über den Bild-Optimierer der App geladen werden)
  remotePatterns: [
    // Kartenbilder der Reiseziele
    { protocol: 'https', hostname: 'images.unsplash.com' },
    // Highlights auf der Detailseite
    { protocol: 'https', hostname: 'loremflickr.com' },
  ],
},
```

**/src/components/DestinationCard.tsx** (Ausschnitt)

```tsx
import Image from 'next/image';
```

`eager` ergänzen Sie in den Props (`eager?: boolean`) und bei den Parametern (`eager = false`).

```tsx
<Image
  src={imageUrl}
  alt={`${title}, ${country}`}
  fill
  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
  loading={eager ? 'eager' : 'lazy'}
  className="object-cover"
/>
```

**/src/components/DestinationGrid.tsx** (Ausschnitt)

```tsx
{items.map((item, index) => (
  <li key={item.id} className="grid">
    <DestinationCard
      destination={item}
      href={getHref?.(item)}
      actions={renderActions?.(item)}
      // Erste Reihe sofort laden, der Rest beim Scrollen
      eager={index < 3}
    />
  </li>
))}
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx** (Ausschnitt)

Großes Bild:

```tsx
<Image
  src={destination.imageUrl}
  alt={`${destination.title}, ${destination.country}`}
  fill
  sizes="(min-width: 1152px) 1088px, 100vw"
  loading="eager"
  className="object-cover"
/>
```

Höhepunkte:

```tsx
<Image
  src={highlight.imageUrl}
  alt={highlight.title}
  fill
  sizes="(min-width: 640px) 33vw, 100vw"
  className="object-cover"
/>
```

**/src/app/(main)/destinations/[slug]/_components/SimilarDestinations.tsx** (Ausschnitt)

```tsx
<Image src={destination.imageUrl} alt="" fill sizes="64px" className="object-cover" />
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-4-ladezustaende-und-fehlerseiten-implementieren origin/solution-5-reiseziel-detailseiten-fuer-suchmaschinen-optimieren
```
