/**
 * Destinations-Feature – öffentlicher Einstieg in den Feature-Ordner.
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei
 * (`@/features/destinations`). Innerhalb des Features bleiben relative Imports.
 * Nicht exportierte Dateien gelten als intern. Im Basics-Export entfällt die
 * Datei; dort wird direkt aus den einzelnen Dateien importiert.
 *
 * @workshop react-advanced
 */

/* Components */
// Jetzt gemeinsam genutzt (Katalog und Wishlist): `@/components/DestinationList`
// export { DestinationList } from './components/DestinationList';

/* Pages */
// Seiten nicht mehr exportieren: Sie werden über die Routen per `lazy` geladen.
// Ein statischer Export ergäbe den Import-Kreis Barrel → Seite → Store.
// export { DestinationDetailPage } from './pages/DestinationDetailPage';
// export { DestinationsPage } from './pages/DestinationsPage';

/* Routes */
export { destinationRoutes } from './routes';

/* Services */
export {
  getDestinationById,
  getDestinationBySlug,
  getDestinations,
} from './services/destination.service';

/* Store */
export {
  default as destinationsReducer,
  type DestinationsState,
  fetchDestinations,
  type LoadStatus,
  selectDestinations,
  selectDestinationsError,
  selectDestinationsStatus,
} from './store/destinations.slice';
