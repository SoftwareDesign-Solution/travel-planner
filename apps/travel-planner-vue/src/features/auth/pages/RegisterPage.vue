<script setup lang="ts">
/**
 * RegisterPage – Registrierung unter `/register`.
 *
 * @remarks
 * Formular mit Vue Hook Form und `registerSchema` (Zod). Unter dem Passwort
 * zeigt eine Leiste die geschätzte Stärke (`passwordStrength`, beobachtet über
 * `watch('password')`). Basics: Registrierung direkt über den Auth-Service;
 * `saveSession` legt die Sitzung für den Tab ab (sessionStorage), ohne Store.
 * Advanced: zuerst über den Pinia-Store (`useAuthStore`), dann – aktiv – über die
 * Pinia-Colada-Mutation `useRegisterMutation`, die nach Erfolg die Sitzung an den
 * Store übergibt.
 */

/* Imports */
import { useForm } from '@vuehookform/core';
// import { storeToRefs } from 'pinia';
// import { computed, ref } from 'vue';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import Checkbox from '@/components/Checkbox.vue';
import FormError from '@/components/FormError.vue';
import InputField from '@/components/InputField.vue';
import PasswordField from '@/components/PasswordField.vue';
import { type RegisterValues, registerSchema } from '@/schemas/auth.schema';
import { toErrorMessage } from '@/utils/form-errors';
import { PASSWORD_STRENGTH_LABELS, passwordStrength } from '@/utils/password-strength';

// Basics: Service und Sitzungsspeicher direkt
// import { saveSession } from '@/utils/auth-storage';
// import { register as registerUser } from '../services/auth.service';
import { getRedirectTarget } from '../guards/auth.guard';
import { useRegisterMutation } from '../mutations/auth.mutations';
// import { useAuthStore } from '../store/auth.store';

/* Constants */

/** Farben der drei Balken je Stärke-Stufe. */
const STRENGTH_BARS = [
  ['bg-line', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-teal'],
] as const;

/* Composables */
const route = useRoute();
const router = useRouter();
const { register, handleSubmit, formState, watch } = useForm({
  schema: registerSchema,
  defaultValues: { firstName: '', lastName: '', email: '', password: '', acceptTerms: false },
});
/** Aktuelles Passwort für die Stärke-Anzeige (React: `watch('password')`). */
const password = watch('password');
// const authStore = useAuthStore();
/** Advanced: Anfrage, Lade- und Fehlerzustand über Pinia Colada. */
const { mutateAsync: registerUser, error } = useRegisterMutation();

/* State */
// /** Fehlermeldung vom Server, z. B. „Für diese E-Mail-Adresse gibt es bereits ein Konto.“. */
// const formError = ref<string | null>(null);
// /** Fehlermeldung vom Server aus dem Store; `storeToRefs` hält sie reaktiv. */
// const { error: formError } = storeToRefs(authStore);

/* Computed Properties */
/** Ziel nach Erfolg: vom Auth-Guard übergebene Adresse oder der Katalog. */
const redirectTo = computed(() => getRedirectTarget(route.query));
/** Fehlermeldung vom Server aus der Mutation, z. B. „E-Mail oder Passwort ist falsch.“. */
const formError = computed(() => error.value?.message ?? null);
const errors = computed(() => formState.value.errors);
const isSubmitting = computed(() => formState.value.isSubmitting);
const strength = computed(() => passwordStrength(password.value ?? ''));

/* Functions */

// Basics: Service direkt aufrufen, Sitzung im Browser speichern, kein Store
// /** Registriert, meldet damit direkt an und führt zum Katalog. */
// async function onSubmit(values: RegisterValues) {
//   formError.value = null;
//   try {
//     // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
//     // `parse` wendet die Umformungen an (Namen getrimmt, E-Mail kleingeschrieben)
//     const data = registerSchema.parse(values);
//     // Sitzung nur für den Tab ablegen (sessionStorage), wie im Store
//     const session = await registerUser(data);
//     saveSession(session, false);
//     await router.replace(redirectTo.value);
//   } catch (error) {
//     formError.value = error instanceof Error ? error.message : String(error);
//   }
// }

// Advanced (vor Pinia Colada): Registrierung über den Pinia-Store
// /** Registriert über den Store, meldet damit direkt an und führt zum Katalog. */
// async function onSubmit(values: RegisterValues) {
//   // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
//   // `parse` wendet die Umformungen an (Namen getrimmt, E-Mail kleingeschrieben)
//   const data = registerSchema.parse(values);
//   if (await authStore.registerUser(data)) {
//     await router.replace('/destinations');
//   }
// }

/** Registriert über die Mutation, meldet damit direkt an und führt zum Katalog. */
async function onSubmit(values: RegisterValues) {
  // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
  // `parse` wendet die Umformungen an (Namen getrimmt, E-Mail kleingeschrieben)
  const data = registerSchema.parse(values);
  try {
    await registerUser(data);
    // await router.replace('/destinations');
    // Zurück zur Seite, von der der Auth-Guard umgeleitet hat
    await router.replace(redirectTo.value);
  } catch {
    // `mutateAsync` wirft bei Fehlern; die Meldung zeigt `error` der Mutation
  }
}

/** Submit-Handler: prüft mit dem Schema und ruft bei Erfolg `onSubmit` auf. */
const submit = handleSubmit(onSubmit);

// /* Lifecycle */
// // Alte Fehlermeldung (z. B. vom Login) nicht mitnehmen
// authStore.clearError();
</script>

<template>
  <div>
    <h1 class="font-display text-[44px] leading-none">
      Konto erstellen
    </h1>
    <p class="mt-3 text-[15px] text-ink-soft">
      Schon dabei?
      <!-- Umleitungsziel des Auth-Guards beim Wechsel zwischen Login und Registrierung behalten -->
      <RouterLink
        :to="{ path: '/login', query: route.query }"
        class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
      >
        Zum Login
      </RouterLink>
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
</template>
