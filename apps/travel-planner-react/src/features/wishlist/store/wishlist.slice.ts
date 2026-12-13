/**
 * Wishlist-Slice – Redux-Zustand der persönlichen Wishlist.
 *
 * @remarks
 * Lädt die Einträge des angemeldeten Benutzers und merkt neue Reiseziele vor.
 * `pendingDestinationIds` enthält Reiseziele, deren Hinzufügen gerade läuft,
 * damit der Button währenddessen gesperrt ist. Beim Abmelden (App-Action
 * `sessionEnded`) wird der Zustand zurückgesetzt, damit kein fremder Benutzer die
 * Einträge sieht – ohne Abhängigkeit zum Auth-Feature.
 *
 * @workshop react-advanced
 */

/* Imports */
import { createAsyncThunk, createSlice, type WithSlice } from '@reduxjs/toolkit';

import { sessionEnded } from '@/app/actions';
import { rootReducer } from '@/app/store';
import type { Destination } from '@/schemas/destination.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

// Ausgangslage: direkter Import aus dem Auth-Feature (Features voneinander abhängig)
// import { loggedOut } from '@/features/auth';
import { toApiError } from '@/services/api-client';

import { addToWishlist, getWishlist } from '../services/wishlist.service';

/* Interfaces / Types */

/** Ladestatus der Wishlist. */
export type WishlistStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/** Zustand des Slices. */
export interface WishlistState {
  items: Wishlist[];
  status: WishlistStatus;
  /** Fehler beim Laden der Wishlist. */
  error: string | null;
  /** Fehler beim Merken eines Reiseziels (getrennt, damit er keinen Ladefehler vortäuscht). */
  addError: string | null;
  /** Reiseziele (Katalog-IDs), deren Hinzufügen gerade läuft. */
  pendingDestinationIds: number[];
}

/* Constants */
const initialState: WishlistState = {
  items: [],
  status: 'idle',
  error: null,
  addError: null,
  pendingDestinationIds: [],
};

/* Functions */

/** Lädt die Wishlist des angemeldeten Benutzers. */
export const fetchWishlist = createAsyncThunk<Wishlist[], number, { rejectValue: string }>(
  'wishlist/fetch',
  async (userId, { rejectWithValue }) => {
    try {
      return await getWishlist(userId);
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

/** Merkt ein Reiseziel in der Wishlist. */
export const addDestinationToWishlist = createAsyncThunk<
  Wishlist,
  { destination: Destination; userId: number },
  { rejectValue: string }
>('wishlist/add', async ({ destination, userId }, { rejectWithValue }) => {
  try {
    return await addToWishlist(destination, userId);
  } catch (error) {
    return rejectWithValue(toApiError(error).message);
  }
});

/* Slice */
export const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    /** Entfernt die Fehlermeldung vom Merken. */
    clearWishlistError: (state) => {
      state.addError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
      })
      .addCase(addDestinationToWishlist.pending, (state, action) => {
        state.addError = null;
        state.pendingDestinationIds.push(action.meta.arg.destination.id);
      })
      .addCase(addDestinationToWishlist.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.pendingDestinationIds = state.pendingDestinationIds.filter(
          (id) => id !== action.meta.arg.destination.id,
        );
      })
      .addCase(addDestinationToWishlist.rejected, (state, action) => {
        state.addError = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
        state.pendingDestinationIds = state.pendingDestinationIds.filter(
          (id) => id !== action.meta.arg.destination.id,
        );
      })
      // Beim Abmelden alles verwerfen
      // Ausgangslage: Action Creator aus dem Auth-Feature
      // .addCase(loggedOut, () => initialState);
      // Action-Type als String: entkoppelt nur scheinbar, ohne Typprüfung
      // .addCase('auth/loggedOut', () => initialState);
      // Aktiv: gemeinsame App-Action aus src/app (siehe docs/WORKSHOP-THEMEN.md)
      .addCase(sessionEnded, () => initialState);
  },
  selectors: {
    selectWishlistItems: (state) => state.items,
    selectWishlistStatus: (state) => state.status,
    selectWishlistError: (state) => state.error,
    selectWishlistAddError: (state) => state.addError,
    selectPendingDestinationIds: (state) => state.pendingDestinationIds,
    /** Ist das Reiseziel (Katalog-ID) schon gemerkt? */
    selectIsInWishlist: (state, destinationId: number) =>
      state.items.some((entry) => entry.destinationId === destinationId),
    /** Läuft das Hinzufügen für dieses Reiseziel gerade? */
    selectIsAddPending: (state, destinationId: number) =>
      state.pendingDestinationIds.includes(destinationId),
  },
});

export const { clearWishlistError } = wishlistSlice.actions;

/* Injection */

// Typen: RootState kennt ab jetzt den Schlüssel `wishlist`
declare module '@/app/store' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface LazyLoadedSlices extends WithSlice<typeof wishlistSlice> {}
}

/** Slice im Wurzel-Reducer registrieren, sobald diese Datei importiert wird. */
const injectedWishlistSlice = wishlistSlice.injectInto(rootReducer);

/* Selectors */
export const {
  selectWishlistItems,
  selectWishlistStatus,
  selectWishlistError,
  selectWishlistAddError,
  selectPendingDestinationIds,
  selectIsInWishlist,
  selectIsAddPending,
} = injectedWishlistSlice.selectors;

export default wishlistSlice.reducer;
