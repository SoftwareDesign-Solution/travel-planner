<script setup lang="ts">
/**
 * LoginPage – Anmeldung mit E-Mail und Passwort unter `/login`.
 *
 * @remarks
 * Formular mit Vue Hook Form (`useForm`, React: react-hook-form) und
 * `loginSchema` (Zod). Fehler vom Server erscheinen als `FormError` über den
 * Feldern. Basics: Anmeldung direkt über den Auth-Service; `saveSession` legt die
 * Sitzung im Browser ab (local- bzw. sessionStorage), ohne Store. Advanced: zuerst
 * über den Pinia-Store (`useAuthStore`), dann – aktiv – über die Pinia-Colada-
 * Mutation `useLoginMutation`, die nach Erfolg die Sitzung an den Store übergibt.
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
import { loginSchema, type LoginValues } from '@/schemas/auth.schema';
import { toErrorMessage } from '@/utils/form-errors';

// Basics: Service und Sitzungsspeicher direkt
// import { saveSession } from '@/utils/auth-storage';
// import { login } from '../services/auth.service';
import { getRedirectTarget } from '../guards/auth.guard';
import { useLoginMutation } from '../mutations/auth.mutations';
// import { useAuthStore } from '../store/auth.store';

/* Composables */
const route = useRoute();
const router = useRouter();
const { register, handleSubmit, formState } = useForm({
  schema: loginSchema,
  defaultValues: { email: '', password: '', remember: false },
});
// const authStore = useAuthStore();
/** Advanced: Anfrage, Lade- und Fehlerzustand über Pinia Colada. */
const { mutateAsync: loginUser, error } = useLoginMutation();

/* State */
// /** Fehlermeldung vom Server, z. B. „E-Mail oder Passwort ist falsch.“. */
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

/* Functions */

// Basics: Service direkt aufrufen, Sitzung im Browser speichern, kein Store
// /** Meldet an und führt zum Katalog; Fehler erscheinen über dem Formular. */
// async function onSubmit(values: LoginValues) {
//   formError.value = null;
//   try {
//     // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
//     // `parse` wendet die Umformungen an (E-Mail getrimmt und kleingeschrieben)
//     const data = loginSchema.parse(values);
//     // Sitzung je nach „Angemeldet bleiben“ im local- bzw. sessionStorage ablegen
//     const session = await login(data);
//     saveSession(session, data.remember);
//     await router.replace(redirectTo.value);
//   } catch (error) {
//     formError.value = error instanceof Error ? error.message : String(error);
//   }
// }

// Advanced (vor Pinia Colada): Anmeldung über den Pinia-Store
// /** Meldet über den Store an und führt zum Katalog; Fehler hält der Store. */
// async function onSubmit(values: LoginValues) {
//   // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
//   // `parse` wendet die Umformungen an (E-Mail getrimmt und kleingeschrieben)
//   const data = loginSchema.parse(values);
//   if (await authStore.loginUser(data)) {
//     await router.replace('/destinations');
//   }
// }

/** Meldet über die Mutation an und führt zum Katalog; Fehler hält die Mutation. */
async function onSubmit(values: LoginValues) {
  // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
  // `parse` wendet die Umformungen an (E-Mail getrimmt und kleingeschrieben)
  const data = loginSchema.parse(values);
  try {
    await loginUser(data);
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
// // Alte Fehlermeldung (z. B. von der Registrierung) nicht mitnehmen
// authStore.clearError();
</script>

<template>
  <div>
    <h1 class="font-display text-[44px] leading-none">
      Willkommen zurück
    </h1>
    <p class="mt-3 text-[15px] text-ink-soft">
      Noch kein Konto?
      <!-- Umleitungsziel des Auth-Guards beim Wechsel zwischen Login und Registrierung behalten -->
      <RouterLink
        :to="{ path: '/register', query: route.query }"
        class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
      >
        Jetzt registrieren
      </RouterLink>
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

    <Checkbox v-bind="register('remember')">
      Angemeldet bleiben
    </Checkbox>

    <button
      type="submit"
      :disabled="isSubmitting"
      class="btn-primary cursor-pointer py-4 text-[15px] disabled:opacity-60"
    >
      {{ isSubmitting ? 'Wird angemeldet …' : 'Anmelden' }}
    </button>
  </form>
</template>
