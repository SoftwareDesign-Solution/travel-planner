<script setup lang="ts">
/** Registrierung `/register` – Konto mit Name, E-Mail und Passwort anlegen. */

/* Imports */
import { useForm } from '@vuehookform/core';

import { registerSchema, type RegisterValues } from '#shared/schemas/auth.schema';

/* Page Meta */
definePageMeta({ layout: 'auth' });

/* Constants */

/** Farben der drei Balken je Stärke-Stufe. */
const STRENGTH_BARS = [
  ['bg-line', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-teal'],
] as const;

/* Composables */
useHead({ title: 'Konto erstellen' });
const { loggedIn, fetch: fetchSession } = useUserSession();
const { register, handleSubmit, formState, watch } = useForm({
  schema: registerSchema,
  defaultValues: { firstName: '', lastName: '', email: '', password: '', acceptTerms: false },
});
/** Aktuelles Passwort für die Stärke-Anzeige. */
const password = watch('password');

/* State */

/** Fehlermeldung vom Server, z. B. bei bereits vergebener E-Mail. */
const formError = ref<string | null>(null);

/* Computed Properties */

/** Ziel nach Erfolg. */
const redirectTo = ref('/destinations');
const errors = computed(() => formState.value.errors);
const isSubmitting = computed(() => formState.value.isSubmitting);
const strength = computed(() => passwordStrength(password.value ?? ''));

/* Functions */

/** Registriert, meldet damit direkt an und führt zum Ziel. */
async function onSubmit(values: RegisterValues) {
  formError.value = null;
  // TODO: Werte mit registerSchema prüfen, an POST /api/auth/register senden, Sitzung neu lesen, weiterleiten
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
        Konto erstellen
      </h1>
      <p class="mt-3 text-[15px] text-ink-soft">
        Schon dabei?
        <NuxtLink
          to="/login"
          class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
        >
          Zum Login
        </NuxtLink>
      </p>
    </div>

    <form
      class="flex flex-col gap-5"
      novalidate
      @submit="submit"
    >
      <FormError :message="formError" />

      <div class="grid grid-cols-2 gap-3.5">
        <InputField
          label="Vorname"
          autocomplete="given-name"
          :error="toErrorMessage(errors.firstName)"
          v-bind="register('firstName')"
        />
        <InputField
          label="Nachname"
          autocomplete="family-name"
          :error="toErrorMessage(errors.lastName)"
          v-bind="register('lastName')"
        />
      </div>

      <InputField
        label="E-Mail"
        type="email"
        autocomplete="email"
        :error="toErrorMessage(errors.email)"
        v-bind="register('email')"
      />

      <PasswordField
        label="Passwort"
        autocomplete="new-password"
        :error="toErrorMessage(errors.password)"
        v-bind="register('password')"
      >
        <template #hint>
          <div
            class="mt-1 flex items-center gap-2.5"
            aria-live="polite"
          >
            <span
              v-for="(color, index) in STRENGTH_BARS[strength]"
              :key="index"
              class="h-1 flex-1 rounded"
              :class="color"
            />
            <span class="w-12 font-mono text-[11px] text-ink-soft">
              {{ PASSWORD_STRENGTH_LABELS[strength] }}
            </span>
          </div>
        </template>
      </PasswordField>

      <div>
        <Checkbox
          :aria-invalid="errors.acceptTerms ? true : undefined"
          v-bind="register('acceptTerms')"
        >
          Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.
        </Checkbox>
        <p
          v-if="errors.acceptTerms"
          role="alert"
          class="error-msg"
        >
          <span aria-hidden="true">!</span> {{ toErrorMessage(errors.acceptTerms) }}
        </p>
      </div>

      <button
        type="submit"
        :disabled="isSubmitting"
        class="focus-ring cursor-pointer rounded-lg bg-ink py-4 text-[15px] font-semibold text-white hover:bg-ink/90 disabled:opacity-60"
      >
        {{ isSubmitting ? 'Konto wird erstellt …' : 'Konto erstellen' }}
      </button>
    </form>
  </div>
</template>
