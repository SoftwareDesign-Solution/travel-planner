/**
 * Auth-Slice – Redux-Zustand der Sitzung (Login, Registrierung, Abmelden).
 *
 * @remarks
 * Startet mit einer gespeicherten, gültigen Sitzung (Reload). Login und
 * Registrierung laufen als `createAsyncThunk` über den Auth-Service und
 * speichern die Sitzung je nach „Angemeldet bleiben“ im Browser. Fehler kommen
 * als deutsche Meldung aus dem `ApiError`.
 *
 * @workshop react-advanced
 */

/* Imports */
import { createAsyncThunk, createSlice, type WithSlice } from '@reduxjs/toolkit';

import type { AuthSession, LoginValues, RegisterValues } from '@/schemas/auth.schema';

import { sessionEnded } from '@/app/actions';
import { type AppDispatch, rootReducer } from '@/app/store';
import { toApiError } from '@/services/api-client';
import { clearSession, loadSession, saveSession } from '@/utils/auth-storage';
import { isExpired } from '@/utils/jwt';

import { login, register } from '../services/auth.service';

/* Interfaces / Types */

/** Status der letzten Login- bzw. Registrierungsanfrage. */
export type AuthStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/** Zustand des Slices. */
export interface AuthState {
  session: AuthSession | null;
  status: AuthStatus;
  error: string | null;
}

/* Constants */
const initialState: AuthState = {
  // Nach einem Reload mit gespeicherter Sitzung starten
  session: loadSession(),
  status: 'idle',
  error: null,
};

/* Functions */

/** Meldet an und speichert die Sitzung (`remember` → localStorage). */
export const loginUser = createAsyncThunk<AuthSession, LoginValues, { rejectValue: string }>(
  'auth/login',
  async (values, { rejectWithValue }) => {
    try {
      const session = await login(values);
      saveSession(session, values.remember);
      return session;
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

/** Registriert, meldet direkt an und speichert die Sitzung für den Tab. */
export const registerUser = createAsyncThunk<
  AuthSession,
  RegisterValues,
  { rejectValue: string }
>('auth/register', async (values, { rejectWithValue }) => {
  try {
    const session = await register(values);
    saveSession(session, false);
    return session;
  } catch (error) {
    return rejectWithValue(toApiError(error).message);
  }
});

/* Slice */
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Ersetzt durch die App-Action `sessionEnded` (siehe extraReducers)
    // /** Setzt die Sitzung zurück; das Löschen im Speicher übernimmt `logoutUser`. */
    // loggedOut: (state) => {
    //   state.session = null;
    //   state.status = 'idle';
    //   state.error = null;
    // },
    /** Entfernt eine alte Fehlermeldung, z. B. beim Öffnen des Formulars. */
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Abmelden: Sitzung zurücksetzen; das Löschen im Speicher übernimmt `logoutUser`
    builder.addCase(sessionEnded, (state) => {
      state.session = null;
      state.status = 'idle';
      state.error = null;
    });

    for (const thunk of [loginUser, registerUser]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = 'loading';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = 'succeeded';
          state.session = action.payload;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'failed';
          state.error = action.payload ?? 'Ein unerwarteter Fehler ist aufgetreten.';
        });
    }
  },
  // Selektoren im Slice: Nach dem Inject bekommen sie den Teilzustand übergeben
  selectors: {
    selectSession: (state) => state.session,
    selectCurrentUser: (state) => state.session?.user ?? null,
    selectAuthStatus: (state) => state.status,
    selectAuthError: (state) => state.error,
    /** Angemeldet, solange eine Sitzung besteht und das Token nicht abgelaufen ist. */
    selectIsAuthenticated: (state) =>
      state.session !== null && !isExpired(state.session.expiresAt),
  },
});

/* Injection */

// Typen: RootState kennt ab jetzt den Schlüssel `auth`
declare module '@/app/store' {
  // Muss ein `interface` bleiben: Nur Interfaces lassen sich per Declaration Merging
  // erweitern. `eslint --fix` würde es sonst in einen `type` umwandeln – das bricht RootState.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
  interface LazyLoadedSlices extends WithSlice<typeof authSlice> {}
}

/** Slice im Wurzel-Reducer registrieren, sobald diese Datei importiert wird. */
const injectedAuthSlice = authSlice.injectInto(rootReducer);

export const { clearAuthError } = authSlice.actions;
// /** Wird beim Abmelden ausgelöst; andere Slices (z. B. Wishlist) setzen sich damit zurück. */
// export const { loggedOut } = authSlice.actions;

/** Meldet ab: Sitzung im Speicher löschen und Zustand zurücksetzen. */
export function logoutUser() {
  return (dispatch: AppDispatch) => {
    clearSession();
    // dispatch(authSlice.actions.loggedOut());
    // App-Action: Auth und alle anderen benutzerbezogenen Slices setzen sich zurück
    dispatch(sessionEnded());
  };
}

// /* Selectors */
// export const selectSession = (state: RootState) => state.auth.session;
// export const selectCurrentUser = (state: RootState) => state.auth.session?.user ?? null;
// export const selectAuthStatus = (state: RootState) => state.auth.status;
// export const selectAuthError = (state: RootState) => state.auth.error;

// /** Angemeldet, solange eine Sitzung besteht und das Token nicht abgelaufen ist. */
// export const selectIsAuthenticated = (state: RootState) =>
//   state.auth.session !== null && !isExpired(state.auth.session.expiresAt);

/* Selectors */
export const {
  selectSession,
  selectCurrentUser,
  selectAuthStatus,
  selectAuthError,
  selectIsAuthenticated,
} = injectedAuthSlice.selectors;

export default authSlice.reducer;
