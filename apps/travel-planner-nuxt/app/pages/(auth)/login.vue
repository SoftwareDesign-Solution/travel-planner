<script setup lang="ts">
/**
 * Login-Seite `/login` – Anmeldung mit E-Mail und Passwort.
 *
 * @remarks
 * Formular mit Vue Hook Form und `loginSchema` wie in der Vue-App. Abgeschickt
 * wird mit `$fetch` an die eigene Server-Route `POST /api/auth/login`; die
 * setzt das Sitzungs-Cookie. Danach liest `fetch()` aus `useUserSession` die
 * Sitzung neu, damit Header und Middleware den Benutzer kennen, und es geht
 * zur gewünschten Seite (`?redirect=`) zurück.
 *
 * Keine Checkbox „Angemeldet bleiben“: Die Laufzeit der Sitzung regelt
 * nuxt-auth-utils für alle gleich (Entscheidung vom 22.12.2026).
 *
 * Vue-App zum Vergleich: `useLoginMutation` (Pinia Colada) bzw. Auth-Store,
 * Sitzung mit Token im Browser-Speicher.
 *
 * @workshop nuxt
 * @exercise nuxt/14.3 Registrierung und Anmeldung implementieren\Mit E-Mail und Passwort anmelden
 */

/* Imports */
import { useForm } from '@vuehookform/core';

import { loginSchema, type LoginValues } from '#shared/schemas/auth.schema';

/* Page Meta */
definePageMeta({ layout: 'auth' });

/* Composables */
useHead({ title: 'Anmelden' });
/** @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
const route = useRoute();
/** @solution-end */
/** @exercise-end */
const { loggedIn, fetch: fetchSession } = useUserSession();
const { register, handleSubmit, formState } = useForm({
  schema: loginSchema,
  defaultValues: { email: '', password: '' },
});

/* State */

/** Fehlermeldung vom Server, z. B. „E-Mail oder Passwort ist falsch.“. */
const formError = ref<string | null>(null);

/* Computed Properties */

/** Ziel nach Erfolg. */
/** @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
const redirectTo = computed(() => getRedirectTarget(route.query.redirect));
/** @solution-end */
/** @exercise-starter
const redirectTo = ref('/destinations');
*/
/** @exercise-end */
const errors = computed(() => formState.value.errors);
const isSubmitting = computed(() => formState.value.isSubmitting);

/* Functions */

/** Meldet an, liest die Sitzung neu und führt zum Ziel; Fehler erscheinen über dem Formular. */
async function onSubmit(values: LoginValues) {
  formError.value = null;
  // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
  // `parse` wendet die Umformungen an (E-Mail getrimmt und kleingeschrieben)
  const data = loginSchema.parse(values);
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: data });
    await fetchSession();
    await navigateTo(redirectTo.value, { replace: true });
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  }
}

/** Submit-Handler: prüft mit dem Schema und ruft bei Erfolg `onSubmit` auf. */
const submit = handleSubmit(onSubmit);

/* Lifecycle */

// Schon angemeldet: Formular überspringen
if (loggedIn.value) {
  await navigateTo(redirectTo.value, { replace: true });
}
</script>

<template>
  <div class="contents">
    <!-- `contents`: eine Wurzel für die Seite, ohne das Raster des Layouts zu stören -->
    <div>
      <h1 class="font-display text-[44px] leading-none">
        Willkommen zurück
      </h1>
      <p class="mt-3 text-[15px] text-ink-soft">
        Noch kein Konto?
        <!-- @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren -->
        <!-- @solution-start -->
        <!-- Umleitungsziel beim Wechsel zwischen Login und Registrierung behalten -->
        <NuxtLink
          :to="{ path: '/register', query: route.query }"
          class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
        >
          Jetzt registrieren
        </NuxtLink>
        <!-- @solution-end -->
        <!-- @exercise-starter
        <NuxtLink
          to="/register"
          class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
        >
          Jetzt registrieren
        </NuxtLink>
        -->
        <!-- @exercise-end -->
      </p>
    </div>

    <form
      class="flex flex-col gap-6"
      novalidate
      @submit="submit"
    >
      <FormError :message="formError" />

      <InputField
        label="E-Mail"
        type="email"
        autocomplete="email"
        :error="toErrorMessage(errors.email)"
        v-bind="register('email')"
      />

      <PasswordField
        label="Passwort"
        autocomplete="current-password"
        :error="toErrorMessage(errors.password)"
        v-bind="register('password')"
      />

      <button
        type="submit"
        :disabled="isSubmitting"
        class="btn-primary cursor-pointer py-4 text-[15px] disabled:opacity-60"
      >
        {{ isSubmitting ? 'Wird angemeldet …' : 'Anmelden' }}
      </button>
    </form>
  </div>
</template>
