/**
 * Wishlist-Slice – Redux-Zustand der persönlichen Wishlist.
 *
 * @remarks
 * Lädt die Einträge des angemeldeten Benutzers, merkt neue Reiseziele vor und
 * entfernt Einträge. `pendingRemoveIds` sperrt die Löschen-Buttons, solange
 * die Anfrage läuft.
 * Ein Eintrag mit geplanten Reisen lässt sich nicht löschen (Phase 11): Vor dem
 * Löschen fragt `removeWishlistEntry` die Reisen ab; die Meldung erscheint über
 * `removeErrorId` in der betroffenen Karte.
 * `pendingDestinationIds` enthält Reiseziele, deren Hinzufügen gerade läuft,
 * damit der Button währenddessen gesperrt ist. Beim Abmelden (App-Action
 * `sessionEnded`) wird der Zustand zurückgesetzt, damit kein fremder Benutzer die
 * Einträge sieht – ohne Abhängigkeit zum Auth-Feature.
 *
 * @workshop react-advanced
 */

/* Imports */
import { createAsyncThunk, createSlice, type WithSlice } from '@reduxjs/toolkit';

import type { Destination } from '@/schemas/destination.schema';
import type { Wishlist, WishlistFormValues } from '@/schemas/wishlist.schema';

import { sessionEnded } from '@/app/actions';
import { rootReducer, type RootState } from '@/app/store';
// Ausgangslage: direkter Import aus dem Auth-Feature (Features voneinander abhängig)
// import { loggedOut } from '@/features/auth';
import { hasTripsForWishlistEntry } from '@/features/trips';
import { ApiError, toApiError } from '@/services/api-client';

import {
  addToWishlist,
  createOwnWishlistEntry,
  getWishlist,
  removeFromWishlist,
  replaceWishlistEntry,
} from '../services/wishlist.service';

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
  /** Fehler beim Anlegen eines eigenen Eintrags (Formular „Ziel hinzufügen“). */
  createError: string | null;
  /** Fehler beim Bearbeiten eines Eintrags. */
  editError: string | null;
  /** Fehler beim Entfernen eines Eintrags. */
  removeError: string | null;
  /** Eintrag, zu dem `removeError` gehört (Meldung in der Karte). */
  removeErrorId: number | null;
  /** Wishlist-Einträge (eigene IDs), deren Entfernen gerade läuft. */
  pendingRemoveIds: number[];
  /** Reiseziele (Katalog-IDs), deren Hinzufügen gerade läuft. */
  pendingDestinationIds: number[];
}

/* Constants */
const initialState: WishlistState = {
  items: [],
  status: 'idle',
  error: null,
  addError: null,
  createError: null,
  editError: null,
  removeError: null,
  removeErrorId: null,
  pendingRemoveIds: [],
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
>(
  'wishlist/add',
  async ({ destination, userId }, { rejectWithValue }) => {
    try {
      return await addToWishlist(destination, userId);
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
  {
    // Doppelte Einträge verhindern: nicht starten, wenn das Reiseziel schon gemerkt
    // ist oder gerade gespeichert wird (z. B. Doppelklick)
    condition: ({ destination }, { getState }) => {
      const state = getState() as RootState;
      return (
        !selectIsInWishlist(state, destination.id) && !selectIsAddPending(state, destination.id)
      );
    },
  },
);

/** Legt einen eigenen Eintrag ohne Katalog-Bezug an. */
export const createWishlistEntry = createAsyncThunk<
  Wishlist,
  { values: WishlistFormValues; userId: number },
  { rejectValue: string }
>('wishlist/create', async ({ values, userId }, { rejectWithValue }) => {
  try {
    return await createOwnWishlistEntry(values, userId);
  } catch (error) {
    return rejectWithValue(toApiError(error).message);
  }
});

/** Speichert die Formularwerte eines vorhandenen Eintrags. */
export const editWishlistEntry = createAsyncThunk<
  Wishlist,
  { entry: Wishlist; values: WishlistFormValues },
  { rejectValue: string }
>('wishlist/edit', async ({ entry, values }, { rejectWithValue }) => {
  try {
    // Formularwerte überschreiben den Eintrag; eine geleerte Höchstdauer
    // (undefined) fällt beim Senden weg
    return await replaceWishlistEntry({ ...entry, ...values });
  } catch (error) {
    return rejectWithValue(toApiError(error).message);
  }
});

/** Meldung, wenn für einen Eintrag noch Reisen geplant sind. */
export const WISHLIST_ENTRY_HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/** Entfernt einen Eintrag aus der Wishlist (Wishlist-ID, nicht Katalog-ID). */
export const removeWishlistEntry = createAsyncThunk<number, number, { rejectValue: string }>(
  'wishlist/remove',
  async (id, { getState, rejectWithValue }) => {
    try {
      // Vor Phase 11: direkt löschen
      // await removeFromWishlist(id);
      // Ab Phase 11: Einträge mit geplanten Reisen bleiben (wie 409 in Next.js/Nuxt)
      const entry = selectWishlistItems(getState() as RootState).find((item) => item.id === id);
      if (entry && (await hasTripsForWishlistEntry(id, entry.userId))) {
        throw new ApiError(WISHLIST_ENTRY_HAS_TRIPS, 409);
      }
      await removeFromWishlist(id);
      return id;
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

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
        // state.items.push(action.payload);
        // Der Service kann einen schon vorhandenen Eintrag liefern – nicht doppelt aufnehmen
        if (!state.items.some((entry) => entry.id === action.payload.id)) {
          state.items.push(action.payload);
        }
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
      .addCase(createWishlistEntry.pending, (state) => {
        state.createError = null;
      })
      .addCase(createWishlistEntry.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(createWishlistEntry.rejected, (state, action) => {
        state.createError = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
      })
      .addCase(editWishlistEntry.pending, (state) => {
        state.editError = null;
      })
      .addCase(editWishlistEntry.fulfilled, (state, action) => {
        const index = state.items.findIndex((entry) => entry.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(editWishlistEntry.rejected, (state, action) => {
        state.editError = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
      })
      .addCase(removeWishlistEntry.pending, (state, action) => {
        state.removeError = null;
        state.removeErrorId = null;
        state.pendingRemoveIds.push(action.meta.arg);
      })
      .addCase(removeWishlistEntry.fulfilled, (state, action) => {
        state.items = state.items.filter((entry) => entry.id !== action.payload);
        state.pendingRemoveIds = state.pendingRemoveIds.filter((id) => id !== action.payload);
      })
      .addCase(removeWishlistEntry.rejected, (state, action) => {
        state.removeError = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
        state.removeErrorId = action.meta.arg;
        state.pendingRemoveIds = state.pendingRemoveIds.filter((id) => id !== action.meta.arg);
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
    selectWishlistRemoveError: (state) => state.removeError,
    selectWishlistRemoveErrorId: (state) => state.removeErrorId,
    selectWishlistCreateError: (state) => state.createError,
    selectWishlistEditError: (state) => state.editError,
    selectPendingRemoveIds: (state) => state.pendingRemoveIds,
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
  // Muss ein `interface` bleiben: Nur Interfaces lassen sich per Declaration Merging
  // erweitern. `eslint --fix` würde es sonst in einen `type` umwandeln – das bricht RootState.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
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
  selectWishlistRemoveError,
  selectWishlistRemoveErrorId,
  selectWishlistCreateError,
  selectWishlistEditError,
  selectPendingRemoveIds,
  selectIsInWishlist,
  selectIsAddPending,
} = injectedWishlistSlice.selectors;

export default wishlistSlice.reducer;
