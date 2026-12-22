/**
 * Felder, die eine `DestinationCard` anzeigt.
 *
 * @remarks
 * Gemeinsamer Nenner von Reiseziel (`Destination`) und Wishlist-Eintrag: Bei
 * Wishlist-Einträgen sind z. B. `slug` und `details` optional, deshalb erwartet
 * die Karte nicht den vollständigen `Destination`-Typ. Eigene Datei, weil sich
 * Typen aus einer `.vue`-Datei schlecht importieren lassen.
 */

/* Imports */
import type { Destination } from '../schemas/destination.schema';

/* Interfaces / Types */

/** Gemeinsame Felder von Reiseziel und Wishlist-Eintrag, die die Karte anzeigt. */
export type CardDestination = Pick<
  Destination,
  | 'country'
  | 'description'
  | 'duration'
  | 'durationMax'
  | 'imageUrl'
  | 'price'
  | 'season'
  | 'tags'
  | 'title'
>;
