/**
 * Startseite `/` – leitet zum Katalog weiter.
 *
 * @remarks
 * Wie in der React-App gibt es keine eigene Startseite; `redirect` wirkt schon
 * auf dem Server, der Browser lädt direkt `/destinations`. Vorher stand hier ein
 * Platzhalter, bis Header und Katalog fertig waren (auskommentiert).
 *
 * @workshop next
 *
 */

/** @exercise-begin next/01.2 Grundstruktur des Travel Planners erstellen\Startseite und Katalogseite anlegen */
/** @solution-start */

/* Imports */
import { redirect } from 'next/navigation';

/* Component */
export default function HomePage() {
  redirect('/destinations');
}
/** @solution-end */
/** @exercise-starter
export default function HomePage() {
  // TODO: Aufgabe 1.2 – Platzhalter löschen, die Startseite entsteht neu unter src/app/(main)/page.tsx
  return <h1>Startseite des Travel Planners</h1>;
}
*/
/** @exercise-end */
