/**
 * Wishlist-Feature – öffentlicher Einstieg in den Feature-Ordner.
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei (`@/features/wishlist`).
 * Seiten werden nicht exportiert, sondern über `wishlistRoutes` per `lazy` geladen.
 * Im Basics-Export entfällt die Datei; dort wird direkt aus den einzelnen Dateien importiert.
 *
 * @workshop react-advanced
 */

/* Components */
export { AddToWishlistAction } from './components/AddToWishlistAction';
export { AddWishlistEntryDialog } from './components/AddWishlistEntryDialog';
// Seit Phase 11 in src/components (auch von den Reisen genutzt):
// export { EditDeleteActions } from './components/EditDeleteActions';
export { EditWishlistEntryDialog } from './components/EditWishlistEntryDialog';

/* Hooks */
export { useWishlistAction } from './hooks/useWishlistAction';

/* Routes */
export { wishlistRoutes } from './routes';

/* Services */
export {
  addToWishlist,
  createOwnWishlistEntry,
  getWishlist,
  removeFromWishlist,
  replaceWishlistEntry,
  toWishlistEntry,
  updateWishlistEntry,
} from './services/wishlist.service';

/* Store */
export {
  addDestinationToWishlist,
  clearWishlistError,
  createWishlistEntry,
  editWishlistEntry,
  fetchWishlist,
  removeWishlistEntry,
  selectIsAddPending,
  selectIsInWishlist,
  selectPendingDestinationIds,
  selectPendingRemoveIds,
  selectWishlistAddError,
  selectWishlistCreateError,
  selectWishlistEditError,
  selectWishlistError,
  selectWishlistItems,
  selectWishlistRemoveError,
  selectWishlistRemoveErrorId,
  selectWishlistStatus,
  WISHLIST_ENTRY_HAS_TRIPS,
  type WishlistState,
  type WishlistStatus,
} from './store/wishlist.slice';
