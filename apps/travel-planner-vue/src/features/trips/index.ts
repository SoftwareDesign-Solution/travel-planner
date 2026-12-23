/**
 * Trips-Feature – öffentlicher Einstieg in den Feature-Ordner (geplante Reisen).
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei (`@/features/trips`).
 * Die Seite wird nicht exportiert, sondern über `tripsRoutes` per `() => import()`
 * geladen. Die Wishlist nutzt von hier „Reise planen“, den Hinweis „Geplant: …“
 * und die Prüfung vor dem Löschen; umgekehrt kennt dieses Feature die Wishlist nicht.
 *
 * @workshop vue-advanced
 */

/* Components */
export { default as EditTripDialog } from './components/EditTripDialog.vue';
export { default as PlanTripDialog } from './components/PlanTripDialog.vue';
export { default as TripCard } from './components/TripCard.vue';
export { default as TripForm } from './components/TripForm.vue';
export { default as TripPlannedHint } from './components/TripPlannedHint.vue';
export { default as TripStatusBadge } from './components/TripStatusBadge.vue';

/* Mutations */
export {
  type EditTripVariables,
  type RemoveTripVariables,
  useEditTripMutation,
  usePlanTripMutation,
  useRemoveTripMutation,
} from './mutations/trips.mutations';

/* Queries */
export { tripsKey, useTripsQuery } from './queries/trips.query';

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
