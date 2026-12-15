/**
 * Pinia-Colada-Mutations für Login und Registrierung.
 *
 * @remarks
 * Kapseln die Anfrage an den Auth-Service mit `useMutation`: Lade- und
 * Fehlerzustand (`isLoading`, `error`) liefert Pinia Colada, die Seite braucht
 * dafür keinen eigenen State mehr. Nach Erfolg übernimmt der Auth-Store die
 * Sitzung (`setSession`), damit Header, Guards und `apiClient` sie kennen.
 *
 * Bewusst `useMutation` in einer Composable statt `defineMutation`: Jede Seite
 * bekommt ihren eigenen Zustand, eine alte Fehlermeldung verschwindet also beim
 * erneuten Öffnen des Formulars von selbst.
 *
 * @workshop vue-advanced
 */

/* Imports */
import { useMutation } from '@pinia/colada';

import type { LoginValues, RegisterValues } from '@/schemas/auth.schema';

import { login, register } from '../services/auth.service';
import { useAuthStore } from '../store/auth.store';

/* Mutations */

/**
 * Mutation für die Anmeldung.
 *
 * @returns Pinia-Colada-Mutation; `mutateAsync(values)` meldet an und
 * speichert die Sitzung je nach „Angemeldet bleiben“
 */
export function useLoginMutation() {
  const authStore = useAuthStore();

  return useMutation({
    mutation: (values: LoginValues) => login(values),
    onSuccess: (session, values) => authStore.setSession(session, values.remember),
  });
}

/**
 * Mutation für die Registrierung.
 *
 * @returns Pinia-Colada-Mutation; `mutateAsync(values)` registriert, meldet
 * direkt an und speichert die Sitzung für den Tab
 */
export function useRegisterMutation() {
  const authStore = useAuthStore();

  return useMutation({
    mutation: (values: RegisterValues) => register(values),
    onSuccess: (session) => authStore.setSession(session, false),
  });
}
