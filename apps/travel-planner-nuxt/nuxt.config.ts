// Vor Nuxt UI: eigenes Tailwind-Plugin, jetzt bringt @nuxt/ui es mit
// import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from 'node:url';
import { defineNuxtConfig } from 'nuxt/config';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  workspaceDir: '../../',
  devtools: { enabled: true },
  // nuxt-auth-utils: Sitzung im verschlüsselten Cookie (setUserSession, useUserSession, …)
  // Vor Nuxt UI (Pagination der Wishlist):
  // modules: ['@nx/nuxt/ready-signal', 'nuxt-auth-utils'],
  modules: ['@nx/nuxt/ready-signal', 'nuxt-auth-utils', '@nuxt/ui'],
  // Nuxt UI ohne Dark Mode, das Design kennt nur helle Farben
  ui: {
    colorMode: false,
  },
  // Schriften aus styles.css: @nuxt/fonts (Teil von Nuxt UI) lädt sie beim Build herunter und
  // liefert sie selbst aus. Vorher: nur sichtbar, wenn sie lokal installiert waren
  fonts: {
    defaults: { subsets: ['latin'] },
    families: [
      { name: 'Public Sans', provider: 'google', weights: ['100 900'], styles: ['normal'] },
      { name: 'Instrument Serif', provider: 'google', weights: [400], styles: ['normal', 'italic'] },
      { name: 'IBM Plex Mono', provider: 'google', weights: [400, 500, 600], styles: ['normal'] },
    ],
  },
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
  routeRules: {
    // Öffentlicher Katalog: 60 Sekunden aus dem Zwischenspeicher, danach im Hintergrund erneuern.
    // Vercel wertet `isr` aus; aus `swr` allein würde dort „bis zum nächsten Deployment“
    '/api/destinations': { swr: 60, isr: 60 },
  },
  vite: {
    // Vor Nuxt UI: plugins: [tsconfigPaths({ loose: true }), tailwindcss()],
    // Vorher: durchsucht das ganze Repo, auch dist/workshops und tools/workshops
    // plugins: [tsconfigPaths({ loose: true })],
    plugins: [
      tsconfigPaths({
        loose: true,
        projects: [fileURLToPath(new URL('./tsconfig.json', import.meta.url))],
      }),
    ],
  },
});
