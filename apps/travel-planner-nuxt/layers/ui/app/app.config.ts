/**
 * App-Config des Layers `ui` – Markenname und Farbvarianten.
 *
 * @remarks
 * Anders als `runtimeConfig` steht die App-Config fest im gebauten Code und ist im
 * Browser sichtbar, also nichts Geheimes eintragen. Gelesen wird sie mit
 * `useAppConfig()`.
 *
 * Nuxt führt die Werte aller Layer zusammen: Eine `app/app.config.ts` in der App
 * nennt nur, was abweicht, der Rest kommt von hier.
 *
 * @example
 * ```ts
 * // app/app.config.ts der App: nur der zweite Teil des Schriftzugs ändert sich
 * export default defineAppConfig({ brand: { accent: 'Trainer' } });
 * ```
 */

export default defineAppConfig({
  /** Marke in Seitentitel, Header und Auth-Layout. */
  brand: {
    /** Vollständiger Name, z. B. für Seitentitel und Screenreader. */
    name: 'Travel Planner',
    /** Erster Teil des Schriftzugs. */
    lead: 'Travel',
    /** Zweiter Teil des Schriftzugs, kursiv und farbig. */
    accent: 'Planner',
  },
  /** Farbvarianten großer Flächen, z. B. der linken Spalte im Auth-Layout. */
  tones: {
    teal: { panel: 'bg-teal-dark', accent: 'text-coral-soft' },
    coral: { panel: 'bg-coral-dark', accent: 'text-teal-soft' },
  },
});
