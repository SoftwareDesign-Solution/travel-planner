/**
 * DestinationDetailPage – Detailseite eines Reiseziels unter `/destinations/[slug]`.
 *
 * @remarks
 * Zweiter Weg für Laden und Fehler (die Übersicht nutzt `loading.tsx` und
 * `error.tsx`): Die Seite selbst ist nur ein Rahmen mit dem Zurück-Link. Der
 * Inhalt ({@link DestinationDetail}) lädt seine Daten selbst und steht
 * ausdrücklich in `<Suspense>` (Ladezustand) und {@link SectionErrorBoundary}
 * (Fehler mit „Erneut versuchen“). Der Zurück-Link bleibt dabei immer sichtbar.
 *
 * `generateMetadata` setzt Titel, Beschreibung und bei Reisezielen aus dem
 * Katalog die Open-Graph-Vorschau (absolute URLs über `metadataBase`); dank
 * `cache` (`_lib/get-destination.ts`) wird es je Anfrage nur einmal geladen.
 *
 * Gegenüber der React-App entfallen `useParams`, `useEffect`, `useState` und
 * das Nachladen des Katalogs im Store: Die Seite bekommt den Slug als `params`,
 * der Inhalt wartet einfach auf die Daten.
 *
 * @workshop next
 * @exercise next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen
 */

/* Imports */
/** @exercise-begin next/05.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Titel und Beschreibung setzen */
/** @solution-start */
import type { Metadata } from 'next';

/** @solution-end */
/** @exercise-end */
import Link from 'next/link';
/** @exercise-begin next/04.4 Ladezustände und Fehlerseiten implementieren\Detailseite in Abschnitten laden */
/** @solution-start */
import { Suspense } from 'react';
/** @solution-end */
/** @exercise-starter
import { notFound } from 'next/navigation';
*/
/** @exercise-end */

/** @exercise-begin next/04.4 Ladezustände und Fehlerseiten implementieren\Detailseite in Abschnitten laden */
/** @solution-start */
import { LoadingState } from '@/components/ui/LoadingState';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
/** @solution-end */
/** @exercise-starter
import { getDestinationBySlug } from '@/services/destination.service';
*/
/** @exercise-end */

import { DestinationDetail } from './_components/DestinationDetail';
/** @exercise-begin next/05.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Titel und Beschreibung setzen */
/** @solution-start */
import { getDestination } from './_lib/get-destination';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { getOwnDestination } from './_lib/get-own-destination';
/** @solution-end */
/** @exercise-end */

/* Props */
interface DestinationDetailPageProps {
  /** Parameter der dynamischen Route; seit Next.js 15 als Promise. */
  params: Promise<{ slug: string }>;
}

/** @exercise-begin next/05.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Titel und Beschreibung setzen */
/** @solution-start */
/* Metadata */

/**
 * Seitentitel und Beschreibung aus dem Reiseziel, z. B. „Lissabon, Portugal · Travel Planner“.
 *
 * @param props - Parameter der Route
 * @returns Metadaten der Seite
 */
export async function generateMetadata({ params }: DestinationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  const catalogDestination = await getDestination(slug);
  const destination = catalogDestination ?? (await getOwnDestination(slug));
  /** @solution-end */
  /** @exercise-starter
  const destination = await getDestination(slug);
  */
  /** @exercise-end */
  if (!destination) return { title: 'Reiseziel nicht gefunden' };

  const title = `${destination.title}, ${destination.country}`;
  return {
    title,
    description: destination.description,
    /** @exercise-begin next/05.2 Reiseziel-Detailseiten für Suchmaschinen optimieren\Vorschaukarte mit Open Graph */
    /** @solution-start */
    /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    // Vorschaukarte beim Teilen, nur für den öffentlichen Katalog (eigene Ziele sieht nur der Besitzer).
    // Ersetzt das openGraph des Root Layouts vollständig, daher siteName und locale noch einmal.
    ...(catalogDestination && {
      openGraph: {
        title,
        description: destination.description,
        url: `/destinations/${slug}`,
        siteName: 'Travel Planner',
        locale: 'de_DE',
        type: 'website',
        images: [{ url: destination.imageUrl, alt: destination.title }],
      },
    }),
    /** @solution-end */
    /** @exercise-starter
    // Vorschaukarte beim Teilen; ersetzt das openGraph des Root Layouts vollständig, daher siteName und locale noch einmal
    openGraph: {
      title,
      description: destination.description,
      url: `/destinations/${slug}`,
      siteName: 'Travel Planner',
      locale: 'de_DE',
      type: 'website',
      images: [{ url: destination.imageUrl, alt: destination.title }],
    },
    */
    /** @exercise-end */
    /** @solution-end */
    /** @exercise-end */
  };
}

/** @solution-end */
/** @exercise-end */
/* Component */
/** @exercise-begin next/12.1 Wishlist nach Änderungen aktualisieren\Cache Components aktivieren */
/** @solution-start */
export default function DestinationDetailPage({ params }: DestinationDetailPageProps) {
  /** @solution-end */
  /** @exercise-starter
export default async function DestinationDetailPage({ params }: DestinationDetailPageProps) {
  const { slug } = await params;
*/
  /** @exercise-end */
  /** @exercise-begin next/04.4 Ladezustände und Fehlerseiten implementieren\Detailseite in Abschnitten laden */
  /** @solution-start */
  /** @solution-end */
  /** @exercise-starter
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();
  */
  /** @exercise-end */

  /* Render */
  return (
    <section className="page-container py-10">
      <Link
        href="/destinations"
        className="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
      >
        ← Alle Reiseziele
      </Link>

      {/* @exercise-begin next/04.4 Ladezustände und Fehlerseiten implementieren\Detailseite in Abschnitten laden */}
      {/* @solution-start */}
      <SectionErrorBoundary title="Reiseziel konnte nicht geladen werden">
        <Suspense fallback={<LoadingState message="Reiseziel wird geladen …" />}>
          {/* @exercise-begin next/12.1 Wishlist nach Änderungen aktualisieren\Cache Components aktivieren */}
          {/* @solution-start */}
          <DestinationDetail slug={params.then(({ slug }) => slug)} />
          {/* @solution-end */}
          {/* @exercise-starter
          <DestinationDetail slug={slug} />
          */}
          {/* @exercise-end */}
        </Suspense>
      </SectionErrorBoundary>
      {/* @solution-end */}
      {/* @exercise-starter
      <DestinationDetail destination={destination} />
      */}
      {/* @exercise-end */}
    </section>
  );
}
