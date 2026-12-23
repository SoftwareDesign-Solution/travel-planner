/**
 * Wishlist-Feature – öffentlicher Einstieg in den Feature-Ordner.
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei (`@/features/wishlist`).
 * Seiten werden nicht exportiert, sondern über `wishlistRoutes` per `() => import()`
 * geladen. Im Basics-Export entfällt die Datei; dort wird direkt aus den
 * einzelnen Dateien importiert.
 *
 * @workshop vue-advanced
 */

/* Components */
export { default as AddToWishlistAction } from './components/AddToWishlistAction.vue';
export { default as AddWishlistEntryDialog } from './components/AddWishlistEntryDialog.vue';
// Seit Phase 11 in src/components (auch von den Reisen genutzt):
// export { default as EditDeleteActions } from './components/EditDeleteActions.vue';
export { default as EditWishlistEntryDialog } from './components/EditWishlistEntryDialog.vue';

/* Mutations */
export {
  type AddToWishlistVariables,
  type CreateWishlistEntryVariables,
  type EditWishlistEntryVariables,
  type RemoveFromWishlistVariables,
  useAddToWishlistMutation,
  useCreateWishlistEntryMutation,
  useEditWishlistEntryMutation,
  useRemoveFromWishlistMutation,
  WISHLIST_ENTRY_HAS_TRIPS,
} from './mutations/wishlist.mutations';

/* Queries */
export { useWishlistQuery, wishlistKey } from './queries/wishlist.query';

/* Routes */
export { wishlistRoutes } from './routes';

/* Services */
export {
  addToWishlist,
  createOwnWishlistEntry,
  findWishlistEntry,
  getWishlist,
  removeFromWishlist,
  replaceWishlistEntry,
  toWishlistEntry,
  updateWishlistEntry,
} from './services/wishlist.service';

/* Store */
export { useWishlistStore, type WishlistStatus } from './store/wishlist.store';
