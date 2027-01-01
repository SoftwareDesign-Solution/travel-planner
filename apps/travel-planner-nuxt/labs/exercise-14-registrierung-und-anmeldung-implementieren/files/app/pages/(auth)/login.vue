<script setup lang="ts">
/** Login-Seite `/login` – Anmeldung mit E-Mail und Passwort. */

/* Imports */
import { useForm } from '@vuehookform/core';

import { loginSchema, type LoginValues } from '#shared/schemas/auth.schema';

/* Page Meta */
definePageMeta({ layout: 'auth' });

/* Composables */
useHead({ title: 'Anmelden' });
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
const redirectTo = ref('/destinations');
const errors = computed(() => formState.value.errors);
const isSubmitting = computed(() => formState.value.isSubmitting);

/* Functions */

/** Meldet an, liest die Sitzung neu und führt zum Ziel; Fehler erscheinen über dem Formular. */
async function onSubmit(values: LoginValues) {
  formError.value = null;
  // TODO: Werte mit loginSchema prüfen, an POST /api/auth/login senden, Sitzung neu lesen, weiterleiten
  console.log(Object.keys(values), fetchSession, redirectTo.value);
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
        <NuxtLink
          to="/register"
          class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
        >
          Jetzt registrieren
        </NuxtLink>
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
