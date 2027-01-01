/**
 * Reiseziel der Detailseite laden – einmal je Anfrage.
 *
 * @remarks
 * `generateMetadata` in `page.tsx` und `DestinationDetail` brauchen beide das
 * Reiseziel. `cache` aus React merkt sich das Ergebnis für die Dauer einer
 * Anfrage, sodass die Datenbank nur einmal gefragt wird.
 *
 * @workshop next
 * @exercise next/05.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Titel und Beschreibung setzen
 */

/* Imports */
import { cache } from 'react';

import { getDestinationBySlug } from '@/services/destination.service';

/* Functions */

/** Reiseziel anhand des Slugs; `null`, wenn es keins gibt. */
export const getDestination = cache(getDestinationBySlug);
