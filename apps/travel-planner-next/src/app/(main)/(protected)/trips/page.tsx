/**
 * Seite „Meine Reisen“ unter `/trips` (nur mit Anmeldung).
 *
 * @remarks
 * Async Server Component: lädt die Reisen des angemeldeten Benutzers (Join auf
 * die Wishlist) und teilt sie in „Kommende Reisen“ (laufende zuerst, dann nach
 * Startdatum) und „Vergangene Reisen“ (zuletzt beendete zuerst), je mit Anzahl
 * und bei den kommenden der Summe der Nächte. Ohne Reisen erscheint ein
 * Leerzustand mit Link zur Wishlist.
 *
 * Der heutige Tag wird hier auf dem Server bestimmt und an die
 * Client-Komponenten weitergegeben. Würde der Browser ihn selbst berechnen,
 * könnten Status und Datumsregel kurz nach Mitternacht vom Server abweichen
 * (Hydration Mismatch). Den Benutzer prüft die Seite selbst mit `verifySession`;
 * der Proxy leitet ohne gültiges Cookie schon vorher zum Login.
 *
 * React-App zum Vergleich: `TripsPage` mit dem Trips-Slice im Browser.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';

import type { Trip } from '@/schemas/trip.schema';

import { TripActions } from '@/components/trips/TripActions';
import { TripCard } from '@/components/trips/TripCard';
import { verifySession } from '@/lib/session';
import { getTrips } from '@/services/trip.service';
import { toIsoDate } from '@/utils/iso-date';
import {
  countNights,
  formatNights,
  formatTripCount,
  getTripStatus,
  splitTrips,
} from '@/utils/trip-dates';

/* Metadata */
export const metadata: Metadata = {
  title: 'Meine Reisen',
};

/* Component */
export default async function TripsPage() {
  /* Daten */
  const { userId } = await verifySession('/trips');
  const trips = await getTrips(userId);

  /* Derived Values */
  const today = toIsoDate(new Date());
  const { upcoming, past } = splitTrips(trips, today);
  const upcomingNights = upcoming.reduce(
    (sum, trip) => sum + countNights(trip.startDate, trip.endDate),
    0,
  );

  /* Render */
  function renderSection(id: string, title: string, items: Trip[], summary: string) {
    if (items.length === 0) return null;
    return (
      <section aria-labelledby={id} className="mt-10">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id={id} className="font-display text-3xl">
            {title}
          </h2>
          <p className="font-mono text-[12.5px] text-ink-soft">{summary}</p>
        </div>
        <ul className="flex flex-col gap-4">
          {items.map((trip) => (
            <li key={trip.id}>
              <TripCard
                trip={trip}
                status={getTripStatus(trip, today)}
                actions={<TripActions trip={trip} today={today} />}
              />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="page-container py-10">
      <header>
        <h1 className="font-display text-5xl">Meine Reisen</h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-ink-soft">
          Hier landen alle Ziele aus deiner Wishlist, für die du einen Zeitraum festgelegt hast –
          mit Notizen zu Unterkunft, Anreise und Ideen vor Ort.
        </p>
      </header>

      {trips.length === 0 ? (
        <section className="mt-10 rounded-xl border border-dashed border-field bg-white px-6 py-14 text-center">
          <p
            aria-hidden="true"
            className="mx-auto grid size-14 place-items-center rounded-full bg-teal-soft font-mono text-teal-ink"
          >
            0
          </p>
          <h2 className="mt-5 font-display text-3xl">Noch keine Reise geplant</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-[15px] leading-relaxed text-ink-soft">
            Such dir ein Ziel aus deiner Wishlist aus und klick auf „Reise planen“. Zeitraum und
            Notizen reichen für den Anfang.
          </p>
          <Link href="/wishlist" className="btn-primary mt-6 inline-block px-6 py-3 text-[14px]">
            Zur Wishlist
          </Link>
        </section>
      ) : (
        <>
          {renderSection(
            'trips-upcoming',
            'Kommende Reisen',
            upcoming,
            `${formatTripCount(upcoming.length)} · ${formatNights(upcomingNights)}`,
          )}
          {renderSection('trips-past', 'Vergangene Reisen', past, formatTripCount(past.length))}
        </>
      )}
    </section>
  );
}
