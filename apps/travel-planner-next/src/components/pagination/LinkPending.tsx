/**
 * LinkPending – markiert einen `<Link>`, solange Next.js die Zielseite lädt.
 *
 * @remarks
 * Rendert während des Ladens ein unsichtbares Element mit `data-pending`. Ein
 * Vorfahre mit der Klasse `group` kann darauf reagieren, ohne selbst Client
 * Component zu sein: `group-has-data-pending:opacity-60` blendet in der Wishlist
 * das Raster ab, die alte Seite bleibt sichtbar. `useLinkStatus` funktioniert nur
 * innerhalb eines `<Link>`.
 *
 * Nuxt-App zum Vergleich: `status === 'pending'` aus `useFetch`.
 *
 * @workshop next
 * @exercise next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern
 */

'use client';

/* Imports */
import { useLinkStatus } from 'next/link';

/* Component */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-pending="" /> : null;
}
