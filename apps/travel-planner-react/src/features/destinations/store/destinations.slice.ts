/**
 * Destinations-Slice – Redux-Zustand der Reiseziele aus dem Katalog.
 *
 * @remarks
 * Lädt die Reiseziele per `createAsyncThunk` über den Destination-Service und
 * hält Liste, Ladestatus und Fehlermeldung. Seiten lesen den Zustand über die
 * Selektoren und lösen das Laden mit `fetchDestinations` aus.
 *
 * @workshop react-advanced
 */

/* Imports */
import { createAsyncThunk, createSlice, type WithSlice } from '@reduxjs/toolkit';

import type { Destination } from '@/schemas/destination.schema';

import { rootReducer, type RootState } from '@/app/store';
import { toApiError } from '@/services/api-client';

import { getDestinations } from '../services/destination.service';

/* Interfaces / Types */

/** Ladestatus eines asynchronen Abrufs. */
export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/** Zustand des Slices. */
export interface DestinationsState {
  items: Destination[];
  status: LoadStatus;
  error: string | null;
}

/* Constants */
const initialState: DestinationsState = {
  items: [],
  status: 'idle',
  error: null,
};

/* Functions */

/** Lädt alle Reiseziele; im Fehlerfall wird die deutsche Meldung des `ApiError` übergeben. */
export const fetchDestinations = createAsyncThunk<Destination[], void, { rejectValue: string }>(
  'destinations/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await getDestinations();
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
  {
    // Kein zweiter Abruf, solange einer läuft (z. B. doppelter Effekt im StrictMode)
    // condition: (_, { getState }) =>
    //   (getState() as RootState).destinations.status !== 'loading',
    condition: (_, { getState }) =>
      selectDestinationsStatus(getState() as RootState) !== 'loading',
  },
);

/* Slice */
export const destinationsSlice = createSlice({
  name: 'destinations',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDestinations.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDestinations.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchDestinations.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
      });
  },
  // Selektoren im Slice: Nach dem Inject bekommen sie den Teilzustand übergeben
  selectors: {
    selectDestinations: (state) => state.items,
    selectDestinationsStatus: (state) => state.status,
    selectDestinationsError: (state) => state.error,
  },
});

/* Injection */

// Typen: RootState kennt ab jetzt den Schlüssel `destinations`
declare module '@/app/store' {
  // Muss ein `interface` bleiben: Nur Interfaces lassen sich per Declaration Merging
  // erweitern. `eslint --fix` würde es sonst in einen `type` umwandeln – das bricht RootState.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
  interface LazyLoadedSlices extends WithSlice<typeof destinationsSlice> {}
}

/** Slice im Wurzel-Reducer registrieren, sobald diese Datei importiert wird. */
const injectedDestinationsSlice = destinationsSlice.injectInto(rootReducer);

// /* Selectors */
// export const selectDestinations = (state: RootState) => state.destinations.items;
// export const selectDestinationsStatus = (state: RootState) => state.destinations.status;
// export const selectDestinationsError = (state: RootState) => state.destinations.error;
/* Selectors */
export const { selectDestinations, selectDestinationsStatus, selectDestinationsError } =
  injectedDestinationsSlice.selectors;

export default destinationsSlice.reducer;
