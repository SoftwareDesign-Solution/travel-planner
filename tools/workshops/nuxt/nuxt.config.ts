// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    /** @exercise-begin nuxt/14.1 Registrierung und Anmeldung implementieren\Nuxt Auth Utils einrichten */
    /** @solution-start */
    // Sitzung im verschlüsselten Cookie (setUserSession, useUserSession, …)
    'nuxt-auth-utils',
    /** @solution-end */
    /** @exercise-end */
  ],
  devtools: { enabled: true },
  // Sprache der Seite; die Titel-Vorlage steht in app.vue, Funktionen sind hier nicht erlaubt
  app: {
    head: {
      htmlAttrs: { lang: 'de' },
    },
  },
  /** @exercise-begin nuxt/19.3 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\UI-Komponenten in einen Layer verschieben */
  /** @solution-start */
  /** @solution-end */
  /** @exercise-starter
  css: ['~/assets/css/styles.css'],
  */
  /** @exercise-end */
  // Nuxt UI ohne Dark Mode, das Design kennt nur helle Farben
  ui: {
    colorMode: false,
  },
  /** @exercise-begin nuxt/09.2 PostgreSQL mit dem Travel Planner verbinden\Verbindung herstellen */
  /** @solution-start */
  // Nur auf dem Server lesbar; die Werte kommen aus der .env (NUXT_DATABASE_URL, …)
  runtimeConfig: {
    databaseUrl: '',
    /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    // KI-Vorschläge, Erklärung in der .env.example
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
    /** @solution-end */
    /** @exercise-end */
  },
  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin nuxt/13.3 Wishlist nach Änderungen aktualisieren\Katalog auf dem Server zwischenspeichern */
  /** @solution-start */
  routeRules: {
    // Öffentlicher Katalog: 60 Sekunden aus dem Zwischenspeicher, danach im Hintergrund erneuern
    '/api/destinations': {
      swr: 60,
      /** @exercise-begin nuxt/29.1 Travel Planner auf Vercel bereitstellen\Projekt vorbereiten */
      /** @solution-start */
      // Vercel wertet `isr` aus; aus `swr` allein würde dort „bis zum nächsten Deployment“
      isr: 60,
      /** @solution-end */
      /** @exercise-end */
    },
  },
  /** @solution-end */
  /** @exercise-end */
  compatibilityDate: '2026-12-01',
  typescript: {
    tsConfig: {
      compilerOptions: { noUncheckedIndexedAccess: false },
      exclude: ['../**/*.spec.ts'],
    },
    sharedTsConfig: {
      compilerOptions: { noUncheckedIndexedAccess: false },
      exclude: ['../**/*.spec.ts'],
    },
    nodeTsConfig: {
      compilerOptions: { noUncheckedIndexedAccess: false },
      exclude: ['../**/*.spec.ts'],
    },
  },
  nitro: {
    typescript: {
      tsConfig: {
        compilerOptions: { noUncheckedIndexedAccess: false },
        // Prisma nur zum Vergleich: Der Client entsteht erst mit pnpm prisma:generate
        exclude: ['../**/*.spec.ts', '../server/db/prisma/**', '../server/test/**'],
      },
    },
  },
  // Schriften aus styles.css: @nuxt/fonts (Teil von Nuxt UI) liefert sie selbst aus
  fonts: {
    defaults: { subsets: ['latin'] },
    families: [
      { name: 'Public Sans', provider: 'google', weights: ['100 900'], styles: ['normal'] },
      { name: 'Instrument Serif', provider: 'google', weights: [400], styles: ['normal', 'italic'] },
      { name: 'IBM Plex Mono', provider: 'google', weights: [400, 500, 600], styles: ['normal'] },
    ],
  },
  /** @exercise-begin nuxt/19.1 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Modul anlegen */
  /** @solution-start */
  // Eigenes Modul aus modules/trip-calendar/, von Nuxt automatisch registriert
  tripCalendar: {
    productName: 'Travel Planner',
  },
  /** @solution-end */
  /** @exercise-end */
});
