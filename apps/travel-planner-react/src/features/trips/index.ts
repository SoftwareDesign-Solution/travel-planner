/**
 * Trips-Feature – öffentlicher Einstieg in den Feature-Ordner (geplante Reisen).
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei (`@/features/trips`).
 * Die Seite wird nicht exportiert, sondern über `tripsRoutes` per `lazy` geladen.
 * Die Wishlist nutzt von hier „Reise planen“, den Hinweis „Geplant: …“ und die
 * Prüfung vor dem Löschen; umgekehrt kennt dieses Feature die Wishlist nicht.
 *
 * @workshop react-advanced
 */

/* Components */
export { EditTripDialog } from './components/EditTripDialog';
export { PlanTripDialog } from './components/PlanTripDialog';
export { TripCard } from './components/TripCard';
export { TripForm } from './components/TripForm';
export { TripPlannedHint } from './components/TripPlannedHint';
export { TripStatusBadge } from './components/TripStatusBadge';

/* Routes */
export { tripsRoutes } from './routes';

/* Services */
export {
  createTrip,
  deleteTrip,
  getTrip,
  getTrips,
  hasTripsForWishlistEntry,
  toTrip,
  updateTrip,
} from './services/trip.service';

/* Store */
export {
  editTrip,
  fetchTrips,
  planTrip,
  removeTrip,
  selectPendingTripRemoveIds,
  selectTripCreateError,
  selectTripEditError,
  selectTripItems,
  selectTripRemoveError,
  selectTripsByWishlistId,
  selectTripsError,
  selectTripsStatus,
  type TripsState,
  type TripsStatus,
} from './store/trips.slice';

/* Utils */
export {
  countNights,
  findNextTrip,
  formatNights,
  formatTripMonth,
  formatTripRange,
  getTripStatus,
  splitTrips,
  type TripStatus,
} from './utils/trip-dates';
