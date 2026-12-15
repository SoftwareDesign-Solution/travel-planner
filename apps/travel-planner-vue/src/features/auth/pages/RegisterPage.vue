<script setup lang="ts">
/**
 * RegisterPage – Registrierung unter `/register` im `AuthLayout`.
 *
 * @remarks
 * Platzhalter für das Layout-Routing; das Formular folgt im Punkt „Registrierung“.
 */
</script>

<template>
  <header>
    <h1 class="font-display text-[44px] leading-none">
      Konto erstellen
    </h1>
    <p class="mt-3 text-[15px] text-ink-soft">
      Schon registriert?
      <RouterLink
        to="/login"
        class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
      >
        Anmelden
      </RouterLink>
    </p>
  </header>
</template>
