import tsconfigPaths from 'vite-tsconfig-paths';
import { defineNuxtConfig } from 'nuxt/config';
import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  workspaceDir: '../../',
  devtools: { enabled: true },
  // nuxt-auth-utils: Sitzung im verschlüsselten Cookie (setUserSession, useUserSession, …)
  modules: ['@nx/nuxt/ready-signal', 'nuxt-auth-utils'],
  devServer: {
    host: 'localhost',
    port: 4200,
  },
  typescript: {
    typeCheck: false, // Typecheck läuft über `nx typecheck`
    tsConfig: {
      extends: '../../../tsconfig.base.json', // Nuxt copies this string as-is to the `./.nuxt/tsconfig.json`, therefore it needs to be relative to that directory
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
  css: ['~/assets/css/styles.css'],
  // Nur auf dem Server lesbar; wird aus NUXT_DATABASE_URL (.env) überschrieben
  runtimeConfig: {
    databaseUrl: '',
  },
  vite: {
    plugins: [tsconfigPaths({ loose: true }), tailwindcss()],
  },
});
