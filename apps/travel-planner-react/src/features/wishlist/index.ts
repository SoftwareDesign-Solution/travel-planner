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
export { EditDeleteActions } from './components/EditDeleteActions';

/* Routes */
export { wishlistRoutes } from './routes';

/* Services */
export {
  addToWishlist,
  createOwnWishlistEntry,
  getWishlist,
  removeFromWishlist,
  toWishlistEntry,
  updateWishlistEntry,
} from './services/wishlist.service';

/* Store */
export {
  addDestinationToWishlist,
  clearWishlistError,
  createWishlistEntry,
  fetchWishlist,
  removeWishlistEntry,
  selectIsAddPending,
  selectIsInWishlist,
  selectPendingDestinationIds,
  selectPendingRemoveIds,
  selectWishlistAddError,
  selectWishlistCreateError,
  selectWishlistError,
  selectWishlistItems,
  selectWishlistRemoveError,
  selectWishlistStatus,
  type WishlistState,
  type WishlistStatus,
} from './store/wishlist.slice';
