/**
 * Auth-Store – Pinia-Zustand der Sitzung (Login, Registrierung, Abmelden).
 *
 * @remarks
 * Setup-Store (React: Auth-Slice mit Redux Toolkit). Startet mit einer
 * gespeicherten, gültigen Sitzung (Reload). Login und Registrierung laufen über
 * den Auth-Service und speichern die Sitzung je nach „Angemeldet bleiben“ im
 * Browser. Fehler kommen als deutsche Meldung aus dem `ApiError`.
 */

/* Imports */
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import type { AuthSession, LoginValues, RegisterValues } from '@/schemas/auth.schema';

import { toApiError } from '@/services/api-client';
import { clearSession, loadSession, saveSession } from '@/utils/auth-storage';
import { isExpired } from '@/utils/jwt';

import { login, register } from '../services/auth.service';

/* Interfaces / Types */

/** Status der letzten Login- bzw. Registrierungsanfrage. */
export type AuthStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/* Store */

/** Sitzung der App; in Komponenten über `useAuthStore()` nutzbar. */
export const useAuthStore = defineStore('auth', () => {
  /* State */
  // Nach einem Reload mit gespeicherter Sitzung starten
  const session = ref<AuthSession | null>(loadSession());
  const status = ref<AuthStatus>('idle');
  const error = ref<string | null>(null);

  /* Getters */
  const currentUser = computed(() => session.value?.user ?? null);
  /** Angemeldet, solange eine Sitzung besteht und das Token nicht abgelaufen ist. */
  const isAuthenticated = computed(
    () => session.value !== null && !isExpired(session.value.expiresAt),
  );

  /* Actions */

  /**
   * Übernimmt eine Sitzung und speichert sie im Browser.
   *
   * @param next - Sitzung vom Server
   * @param remember - `true` = `localStorage`, sonst `sessionStorage`
   */
  function setSession(next: AuthSession, remember: boolean) {
    saveSession(next, remember);
    session.value = next;
    status.value = 'succeeded';
    error.value = null;
  }

  /**
   * Führt eine Anfrage aus und pflegt dabei `status` und `error`.
   *
   * @returns `true` bei Erfolg (React: `loginUser.fulfilled.match(result)`)
   */
  async function run(request: () => Promise<AuthSession>, remember: boolean): Promise<boolean> {
    status.value = 'loading';
    error.value = null;
    try {
      setSession(await request(), remember);
      return true;
    } catch (cause) {
      status.value = 'failed';
      error.value = toApiError(cause).message;
      return false;
    }
  }

  /** Meldet an und speichert die Sitzung (`remember` → localStorage). */
  function loginUser(values: LoginValues): Promise<boolean> {
    return run(() => login(values), values.remember);
  }

  /** Registriert, meldet direkt an und speichert die Sitzung für den Tab. */
  function registerUser(values: RegisterValues): Promise<boolean> {
    return run(() => register(values), false);
  }

  /** Meldet ab: Sitzung im Speicher löschen und Zustand zurücksetzen. */
  function logoutUser() {
    clearSession();
    session.value = null;
    status.value = 'idle';
    error.value = null;
  }

  /** Entfernt eine alte Fehlermeldung, z. B. beim Öffnen des Formulars. */
  function clearError() {
    error.value = null;
  }

  return {
    session,
    status,
    error,
    currentUser,
    isAuthenticated,
    setSession,
    loginUser,
    registerUser,
    logoutUser,
    clearError,
  };
});
