import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from 'node:url';
import { defineNuxtConfig } from 'nuxt/config';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  workspaceDir: '../../',
  devtools: { enabled: true },
  // nuxt-auth-utils: Sitzung im verschlüsselten Cookie (setUserSession, useUserSession, …)
  // Vorher: Modul in der App eingebunden, jetzt im Layer layers/auth (Phase 11b)
  // modules: ['@nx/nuxt/ready-signal', 'nuxt-auth-utils'],
  modules: ['@nx/nuxt/ready-signal'],
  // Eigenes Modul aus modules/trip-calendar/ (Phase 11b), von Nuxt automatisch registriert
  tripCalendar: {
    productName: 'Travel Planner',
  },
  devServer: {
    host: 'localhost',
    port: 4200,
  },
  typescript: {
    typeCheck: false, // Typecheck läuft über `nx typecheck`
    tsConfig: {
      // Vor den E2E-Tests: relativ zu .nuxt/ – passt nicht, wenn @nuxt/test-utils in .nuxt/test/<id>/ baut
      // extends: '../../../tsconfig.base.json', // Nuxt copies this string as-is to the `./.nuxt/tsconfig.json`, therefore it needs to be relative to that directory
      // Absoluter Pfad: gilt für jeden Build-Ordner
      extends: fileURLToPath(new URL('../../tsconfig.base.json', import.meta.url)),
    },
  },
  imports: {
    autoImport: true,
  },
  // Sprache der Seite (Titel-Vorlage in app.vue, Funktionen sind hier nicht erlaubt)
  app: {
    head: {
      htmlAttrs: { lang: 'de' },
    },
  },
  // Vorher: Stylesheet in der App, jetzt im Layer layers/ui (Phase 11b)
  // css: ['~/assets/css/styles.css'],
  // Nur auf dem Server lesbar; Werte kommen aus der .env (NUXT_DATABASE_URL, NUXT_AI_PROVIDER, …)
  runtimeConfig: {
    databaseUrl: '',
    // KI-Vorschläge (Phase 11a), Erklärung in der .env.example
    ai: {
      provider: '',
      vendor: 'google',
      model: '',
      webSearch: true,
      mockDelayMs: 0,
      // Leer = Standard aus server/ai/daily-limit.ts
      dailyLimit: '',
    },
    // API-Schlüssel; NUXT_GOOGLE_GENERATIVE_AI_API_KEY bzw. NUXT_OPENAI_API_KEY
    googleGenerativeAiApiKey: '',
    openaiApiKey: '',
  },
  vite: {
    plugins: [tsconfigPaths({ loose: true }), tailwindcss()],
  },
});
