/**
 * Tests für den Auth-Slice: Login, Registrierung, Fehler, Abmelden und Wiederherstellen.
 *
 * @vitest-environment jsdom
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '@/app/store';
import { ApiError, apiClient } from '@/services/api-client';

import {
  loginUser,
  logoutUser,
  registerUser,
  selectAuthError,
  selectCurrentUser,
  selectIsAuthenticated,
} from './auth.slice';

/* Constants */
const user = { id: 7, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };
const STORAGE_KEY = 'travel-planner.session';

/** Store mit dem echten Wurzel-Reducer, damit auch eingehängte Slices mitlaufen. */
const createStore = () => configureStore({ reducer: rootReducer });

describe('auth.slice', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('meldet an und speichert die Sitzung mit „Angemeldet bleiben“ im localStorage', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { accessToken: 'token', user } });
    const store = createStore();

    await store.dispatch(
      loginUser({ email: 'ada@example.com', password: 'geheim123', remember: true }),
    );

    expect(selectIsAuthenticated(store.getState())).toBe(true);
    expect(selectCurrentUser(store.getState())).toEqual(user);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('schickt beim Login nur E-Mail und Passwort an den Server', async () => {
    const post = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ data: { accessToken: 'token', user } });
    const store = createStore();

    await store.dispatch(
      loginUser({ email: 'ada@example.com', password: 'geheim123', remember: false }),
    );

    expect(post).toHaveBeenCalledWith('/login', {
      email: 'ada@example.com',
      password: 'geheim123',
    });
  });

  it('übernimmt die deutsche Fehlermeldung bei falschen Zugangsdaten', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      new ApiError('E-Mail oder Passwort ist falsch.', 400),
    );
    const store = createStore();

    await store.dispatch(
      loginUser({ email: 'ada@example.com', password: 'falsch', remember: false }),
    );

    expect(selectIsAuthenticated(store.getState())).toBe(false);
    expect(selectAuthError(store.getState())).toBe('E-Mail oder Passwort ist falsch.');
  });

  it('registriert, meldet an und speichert nur für den Tab', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { accessToken: 'token', user } });
    const store = createStore();

    await store.dispatch(
      registerUser({
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        password: 'geheim123',
        acceptTerms: true,
      }),
    );

    expect(selectIsAuthenticated(store.getState())).toBe(true);
    expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('meldet ab: Zustand und Speicher werden geleert', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { accessToken: 'token', user } });
    const store = createStore();
    await store.dispatch(
      loginUser({ email: 'ada@example.com', password: 'geheim123', remember: true }),
    );

    store.dispatch(logoutUser());

    expect(selectIsAuthenticated(store.getState())).toBe(false);
    expect(selectCurrentUser(store.getState())).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('auth.slice – Sitzung nach einem Reload', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    // Der Slice liest die Sitzung beim Laden der Datei; daher frisch importieren
    vi.resetModules();
  });

  it('startet mit einer gespeicherten, gültigen Sitzung', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ accessToken: 'token', user, expiresAt: Date.now() + 60_000 }),
    );

    const { rootReducer: freshRootReducer } = await import('@/app/store');
    const slice = await import('./auth.slice');
    const store = configureStore({ reducer: freshRootReducer });

    expect(slice.selectIsAuthenticated(store.getState())).toBe(true);
    expect(slice.selectCurrentUser(store.getState())).toEqual(user);
  });

  it('verwirft eine abgelaufene Sitzung', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ accessToken: 'token', user, expiresAt: Date.now() - 1 }),
    );

    const { rootReducer: freshRootReducer } = await import('@/app/store');
    const slice = await import('./auth.slice');
    const store = configureStore({ reducer: freshRootReducer });

    expect(slice.selectIsAuthenticated(store.getState())).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
