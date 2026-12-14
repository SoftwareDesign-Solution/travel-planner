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
export { EditDeleteActions } from './components/EditDeleteActions';

/* Routes */
export { wishlistRoutes } from './routes';

/* Services */
export {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  toWishlistEntry,
  updateWishlistEntry,
} from './services/wishlist.service';

/* Store */
export {
  addDestinationToWishlist,
  clearWishlistError,
  fetchWishlist,
  removeWishlistEntry,
  selectIsAddPending,
  selectIsInWishlist,
  selectPendingDestinationIds,
  selectPendingRemoveIds,
  selectWishlistAddError,
  selectWishlistError,
  selectWishlistItems,
  selectWishlistRemoveError,
  selectWishlistStatus,
  type WishlistState,
  type WishlistStatus,
} from './store/wishlist.slice';
