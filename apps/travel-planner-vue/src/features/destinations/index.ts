/**
 * Destinations-Feature – öffentlicher Einstieg in den Feature-Ordner.
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei
 * (`@/features/destinations`). Innerhalb des Features bleiben relative Imports.
 * Nicht exportierte Dateien (z. B. `MonthlyRatingChart`, `SimilarDestinations`)
 * gelten als intern. Im Basics-Export entfällt die Datei; dort wird direkt aus
 * den einzelnen Dateien importiert.
 *
 * @workshop vue-advanced
 */

/* Components */
// Jetzt gemeinsam genutzt (Katalog und Wishlist): `@/components/DestinationList.vue`
// export { default as DestinationList } from './components/DestinationList.vue';

/* Pages */
// Seiten nicht exportieren: Der Router lädt sie per `() => import()` (Code-Splitting).
// Ein statischer Export würde sie in jedes Bundle ziehen, das das Feature importiert.

/* Queries */
export { useDestinationBySlugQuery, useDestinationsQuery } from './queries/destinations.query';

/* Routes */
export { destinationRoutes } from './routes';

/* Services */
export {
  getDestinationById,
  getDestinationBySlug,
  getDestinations,
} from './services/destination.service';
