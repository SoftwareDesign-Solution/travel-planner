/**
 * Layer `ui` – Design-System der App: Theme, neutrale Bausteine und `format-*`-Utils.
 *
 * @remarks
 * Ein Layer ist eine Nuxt-App im Kleinen: gleiche Ordner, eigene `nuxt.config.ts`.
 * Nuxt bindet alles unter `layers/` automatisch ein, ein Eintrag in `extends` ist
 * nicht nötig. Komponenten und Utils stehen in der App ohne Import bereit.
 *
 * Die App hat Vorrang: Eine gleichnamige Komponente in `app/components/`
 * (z. B. `EmptyState.vue`) ersetzt die des Layers, und `app/app.config.ts` der App
 * überschreibt einzelne Werte aus der `app.config.ts` des Layers. Das gilt nur bei
 * automatischen Importen; ein Import mit festem Pfad umgeht es.
 *
 * Der Layer kennt weder Reiseziele noch Wishlist und importiert nichts aus der App.
 *
 * @workshop nuxt
 * @exercise nuxt/19.3 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\UI-Komponenten in einen Layer verschieben
 */

/* Imports */
import { fileURLToPath } from 'node:url';
import { defineNuxtConfig } from 'nuxt/config';

/* Konfiguration */

export default defineNuxtConfig({
  // Absoluter Pfad: `~` zeigt auch im Layer auf den Ordner app/ der App
  css: [fileURLToPath(new URL('./app/assets/css/styles.css', import.meta.url))],
});
