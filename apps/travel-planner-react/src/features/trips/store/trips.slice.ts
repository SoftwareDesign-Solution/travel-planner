/**
 * Trips-Slice – Redux-Zustand der geplanten Reisen.
 *
 * @remarks
 * Aufbau wie `wishlist.slice.ts`: Laden, Anlegen, Bearbeiten und Löschen als
 * Thunks mit getrennten Fehlern, `pendingRemoveIds` sperrt die Löschen-Buttons.
 * Beim Abmelden (App-Action `sessionEnded`) wird der Zustand zurückgesetzt.
 * Die Wishlist liest über {@link selectTripsByWishlistId} die Reisen zu einem
 * Eintrag („Geplant: April 2027“).
 *
 * @workshop react-advanced
 */

/* Imports */
import { createAsyncThunk, createSelector, createSlice, type WithSlice } from '@reduxjs/toolkit';

import type { Trip, TripFormValues } from '@/schemas/trip.schema';

import { sessionEnded } from '@/app/actions';
import { rootReducer, type RootState } from '@/app/store';
import { toApiError } from '@/services/api-client';

import { createTrip, deleteTrip, getTrips, updateTrip } from '../services/trip.service';

/* Interfaces / Types */

/** Ladestatus der Reisen. */
export type TripsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/** Zustand des Slices. */
export interface TripsState {
  items: Trip[];
  status: TripsStatus;
  /** Fehler beim Laden. */
  error: string | null;
  /** Fehler beim Anlegen (Modal „Reise planen“). */
  createError: string | null;
  /** Fehler beim Bearbeiten (Modal „Reise bearbeiten“). */
  editError: string | null;
  /** Fehler beim Löschen. */
  removeError: string | null;
  /** Reisen, deren Löschen gerade läuft. */
  pendingRemoveIds: number[];
}

/* Constants */
const initialState: TripsState = {
  items: [],
  status: 'idle',
  error: null,
  createError: null,
  editError: null,
  removeError: null,
  pendingRemoveIds: [],
};

const UNEXPECTED_ERROR = 'Ein unerwarteter Fehler ist aufgetreten.';

/* Functions */

/** Lädt die Reisen des angemeldeten Benutzers. */
export const fetchTrips = createAsyncThunk<Trip[], number, { rejectValue: string }>(
  'trips/fetch',
  async (userId, { rejectWithValue }) => {
    try {
      return await getTrips(userId);
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

/** Plant eine Reise zu einem Ziel aus der Wishlist. */
export const planTrip = createAsyncThunk<Trip, TripFormValues, { rejectValue: string }>(
  'trips/create',
  async (values, { rejectWithValue }) => {
    try {
      return await createTrip(values);
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

/** Speichert Zeitraum und Notizen einer Reise. */
export const editTrip = createAsyncThunk<
  Trip,
  { trip: Trip; values: TripFormValues },
  { rejectValue: string }
>('trips/edit', async ({ trip, values }, { rejectWithValue }) => {
  try {
    return await updateTrip(trip, values);
  } catch (error) {
    return rejectWithValue(toApiError(error).message);
  }
});

/** Löscht eine Reise; das Ziel bleibt in der Wishlist. */
export const removeTrip = createAsyncThunk<number, number, { rejectValue: string }>(
  'trips/remove',
  async (id, { rejectWithValue }) => {
    try {
      await deleteTrip(id);
      return id;
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

/* Slice */
export const tripsSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTrips.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTrips.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTrips.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? UNEXPECTED_ERROR;
      })
      .addCase(planTrip.pending, (state) => {
        state.createError = null;
      })
      .addCase(planTrip.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(planTrip.rejected, (state, action) => {
        state.createError = action.payload ?? UNEXPECTED_ERROR;
      })
      .addCase(editTrip.pending, (state) => {
        state.editError = null;
      })
      .addCase(editTrip.fulfilled, (state, action) => {
        const index = state.items.findIndex((trip) => trip.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(editTrip.rejected, (state, action) => {
        state.editError = action.payload ?? UNEXPECTED_ERROR;
      })
      .addCase(removeTrip.pending, (state, action) => {
        state.removeError = null;
        state.pendingRemoveIds.push(action.meta.arg);
      })
      .addCase(removeTrip.fulfilled, (state, action) => {
        state.items = state.items.filter((trip) => trip.id !== action.payload);
        state.pendingRemoveIds = state.pendingRemoveIds.filter((id) => id !== action.payload);
      })
      .addCase(removeTrip.rejected, (state, action) => {
        state.removeError = action.payload ?? UNEXPECTED_ERROR;
        state.pendingRemoveIds = state.pendingRemoveIds.filter((id) => id !== action.meta.arg);
      })
      // Beim Abmelden alles verwerfen (gemeinsame App-Action wie in der Wishlist)
      .addCase(sessionEnded, () => initialState);
  },
  selectors: {
    selectTripItems: (state) => state.items,
    selectTripsStatus: (state) => state.status,
    selectTripsError: (state) => state.error,
    selectTripCreateError: (state) => state.createError,
    selectTripEditError: (state) => state.editError,
    selectTripRemoveError: (state) => state.removeError,
    selectPendingTripRemoveIds: (state) => state.pendingRemoveIds,
  },
});

/* Injection */

// Typen: RootState kennt ab jetzt den Schlüssel `trips`
declare module '@/app/store' {
  // Muss ein `interface` bleiben (Declaration Merging, siehe wishlist.slice.ts)
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
  interface LazyLoadedSlices extends WithSlice<typeof tripsSlice> {}
}

/** Slice im Wurzel-Reducer registrieren, sobald diese Datei importiert wird. */
const injectedTripsSlice = tripsSlice.injectInto(rootReducer);

/* Selectors */
export const {
  selectTripItems,
  selectTripsStatus,
  selectTripsError,
  selectTripCreateError,
  selectTripEditError,
  selectTripRemoveError,
  selectPendingTripRemoveIds,
} = injectedTripsSlice.selectors;

/**
 * Reisen gruppiert nach Wishlist-Eintrag, z. B. für den Hinweis auf der Wishlist-Karte.
 *
 * @remarks
 * `createSelector` merkt sich das Ergebnis, solange sich die Reisen nicht ändern –
 * sonst entstünde bei jedem Rendern ein neues Objekt und `useAppSelector` würde
 * unnötig neu rendern.
 */
export const selectTripsByWishlistId = createSelector(
  [(state: RootState) => selectTripItems(state)],
  (trips) => {
    const byWishlistId = new Map<number, Trip[]>();
    for (const trip of trips) {
      byWishlistId.set(trip.wishlistId, [...(byWishlistId.get(trip.wishlistId) ?? []), trip]);
    }
    return byWishlistId;
  },
);

export default tripsSlice.reducer;
