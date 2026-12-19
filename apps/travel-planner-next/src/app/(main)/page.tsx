/**
 * Startseite `/` – leitet zum Katalog weiter.
 *
 * @remarks
 * Wie in der React-App gibt es keine eigene Startseite; `redirect` wirkt schon
 * auf dem Server, der Browser lädt direkt `/destinations`.
 */

/* Imports */
import { redirect } from 'next/navigation';

/* Component */
export default function HomePage() {
  redirect('/destinations');
}
