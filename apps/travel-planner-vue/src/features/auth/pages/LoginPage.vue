<script setup lang="ts">
/**
 * LoginPage – Anmeldung unter `/login` im `AuthLayout`.
 *
 * @remarks
 * Platzhalter für das Layout-Routing; das Formular folgt im Punkt „Login-Seite“.
 */
</script>

<template>
  <header>
    <h1 class="font-display text-[44px] leading-none">
      Willkommen zurück
    </h1>
    <p class="mt-3 text-[15px] text-ink-soft">
      Noch kein Konto?
      <RouterLink
        to="/register"
        class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
      >
        Jetzt registrieren
      </RouterLink>
    </p>
  </header>
</template>
