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
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
import { Suspense } from 'react';

import { LoadingState } from '@/components/ui/LoadingState';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';

import { DestinationDetail } from './_components/DestinationDetail';
import { getDestination } from './_lib/get-destination';
import { getOwnDestination } from './_lib/get-own-destination';

/* Route Segment Config */
export const dynamic = 'force-dynamic';

/* Props */
interface DestinationDetailPageProps {
  /** Parameter der dynamischen Route; seit Next.js 15 als Promise. */
  params: Promise<{ slug: string }>;
}

/* Metadata */

/**
 * Seitentitel und Beschreibung aus dem Reiseziel, z. B. „Lissabon, Portugal · Travel Planner“.
 *
 * @param props - Parameter der Route
 * @returns Metadaten der Seite
 */
export async function generateMetadata({ params }: DestinationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  // Vor Phase 11a: const destination = await getDestination(slug);
  const catalogDestination = await getDestination(slug);
  const destination = catalogDestination ?? (await getOwnDestination(slug));
  if (!destination) return { title: 'Reiseziel nicht gefunden' };

  const title = `${destination.title}, ${destination.country}`;
  return {
    title,
    description: destination.description,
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
  };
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
