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
 * `generateMetadata` setzt Titel und Beschreibung aus dem Reiseziel; dank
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

import { LoadingState } from '@/components/LoadingState';
import { SectionErrorBoundary } from '@/components/SectionErrorBoundary';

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
  const destination = (await getDestination(slug)) ?? (await getOwnDestination(slug));
  if (!destination) return { title: 'Reiseziel nicht gefunden' };

  return {
    title: `${destination.title}, ${destination.country}`,
    description: destination.description,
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
