- [19. Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen](#19-kalender-export-als-modul-und-ui-komponenten-als-layer-bereitstellen)
  - [19.1 Modul anlegen](#191-modul-anlegen)
  - [19.2 Kalender-Datei ausliefern](#192-kalender-datei-ausliefern)
  - [19.3 UI-Komponenten in einen Layer verschieben](#193-ui-komponenten-in-einen-layer-verschieben)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-19-kalender-export-als-modul-und-ui-komponenten-als-layer-bereitstellen`

# 19. Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen

In dieser Aufgabe lagern Sie zwei Teile aus: Der Kalender-Export wird ein eigenes Nuxt-Modul, die allgemeinen Bausteine der Oberfläche wandern in einen Layer. Beides könnten Sie danach in einem anderen Projekt verwenden.

**Ausgangslage**

- Reisen lassen sich planen und anzeigen.
- Komponenten wie `Modal` und `InputField` liegen zusammen mit den fachlichen Komponenten in `app/components`.
- Im Lab-Ordner liegt unter `files` die Datei `create-trip-calendar.ts`. Sie erzeugt den Text einer Kalender-Datei.

## 19.1 Modul anlegen

1. Erstellen Sie das Modul `modules/trip-calendar/index.ts` mit `defineNuxtModule`.
2. Es hat die Option `productName` mit dem Standard „Travel Planner“. In der `nuxt.config.ts` steht sie unter `tripCalendar`.
3. Das Modul schreibt die Option in die private `runtimeConfig`, damit der Server sie lesen kann.

**Akzeptanzkriterien**

- [ ] Ein `console.log` in `setup` erscheint beim Start von `pnpm dev`, obwohl das Modul nicht unter `modules` eingetragen ist. Entfernen Sie die Ausgabe danach wieder.
- [ ] Die `nuxt.config.ts` schlägt im Editor `productName` vor.

**Hinweise**

- Module in `modules/*/index.ts` registriert Nuxt selbst.
- Ein Modul läuft beim Start und beim Build, nicht bei einer Anfrage.
- Dokumentation: [Ordner modules](https://nuxt.com/docs/4.x/directory-structure/modules), [Module entwickeln](https://nuxt.com/docs/4.x/guide/modules)

<details>
<summary>Show solution</summary>
<p>

**/modules/trip-calendar/index.ts**

```ts
/* Imports */
import { defineNuxtModule } from 'nuxt/kit';

/* Interfaces / Types */

/** Optionen des Moduls, in der `nuxt.config.ts` unter `tripCalendar`. */
export interface ModuleOptions {
  /** Name der App; steht als Absender (`PRODID`) in der Kalender-Datei. */
  productName: string;
}

/* Modul */

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'trip-calendar',
    configKey: 'tripCalendar',
  },
  defaults: {
    productName: 'Travel Planner',
  },
  setup(options, nuxt) {
    // Nur auf dem Server lesbar; überschreibbar mit NUXT_TRIP_CALENDAR_PRODUCT_NAME
    nuxt.options.runtimeConfig.tripCalendar = { productName: options.productName };
  },
});
```

**/nuxt.config.ts**

```diff
       { name: 'IBM Plex Mono', provider: 'google', weights: [400, 500, 600], styles: ['normal'] },
     ],
   },
+  // Eigenes Modul aus modules/trip-calendar/, von Nuxt automatisch registriert
+  tripCalendar: {
+    productName: 'Travel Planner',
+  },
 });
```

</p>
</details>

## 19.2 Kalender-Datei ausliefern

1. Kopieren Sie `create-trip-calendar.ts` aus `files` in Ihr Projekt.
2. Ergänzen Sie im Ordner `modules/trip-calendar/runtime`:
   - einen Server-Handler für `GET /api/trips/<id>/calendar.ics`, der nur eigene Reisen ausliefert
   - das Composable `useTripCalendarLink`, das die Adresse zu einer Reise liefert
   - die Komponente `TripCalendarButton` mit dem Text „In den Kalender“
3. Registrieren Sie alle drei im Modul mit den Funktionen aus `nuxt/kit`.
4. Setzen Sie den Button auf jede Reisekarte in `trips.vue`.

**Akzeptanzkriterien**

- [ ] „In den Kalender“ lädt eine Datei wie `reise-kyoto-2030-04-01.ics` herunter.
- [ ] In der Datei steht hinter `PRODID` der Name aus der `nuxt.config.ts`.
- [ ] Mit einem anderen Konto liefert dieselbe Adresse den Status 404, ohne Anmeldung 401.

**Hinweise**

- `createResolver(import.meta.url)` liefert Pfade relativ zum Modul.
- `addServerHandler`, `addImports` und `addComponent` melden die Dateien bei Nuxt an. Danach gibt es sie überall ohne `import`.
- Der Browser lädt die Antwort als Datei herunter, wenn die Kopfzeile `Content-Disposition` mit `attachment` beginnt.
- Auch ein Endpunkt aus einem Modul braucht die Prüfung des Besitzers.
- Dokumentation: [Nuxt Kit](https://nuxt.com/docs/4.x/api/kit)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/(protected)/trips.vue**

```diff
               :status="getTripStatus(trip, today)"
             >
               <template #actions>
+                <TripCalendarButton
+                  :trip="trip"
+                  class="mb-1"
+                />
                 <EditDeleteActions
                   :title="`Reise nach ${trip.title}`"
                   editable
```

**/modules/trip-calendar/index.ts**

```diff
 /* Imports */
-import { defineNuxtModule } from 'nuxt/kit';
+import {
+  addComponent,
+  addImports,
+  addServerHandler,
+  createResolver,
+  defineNuxtModule,
+} from 'nuxt/kit';

 /* Interfaces / Types */

…
     productName: 'Travel Planner',
   },
   setup(options, nuxt) {
+    // Pfade relativ zu dieser Datei, nicht zum Ordner der App
+    const { resolve } = createResolver(import.meta.url);
+
     // Nur auf dem Server lesbar; überschreibbar mit NUXT_TRIP_CALENDAR_PRODUCT_NAME
     nuxt.options.runtimeConfig.tripCalendar = { productName: options.productName };
+
+    addServerHandler({
+      route: '/api/trips/:id/calendar.ics',
+      method: 'get',
+      handler: resolve('./runtime/server/calendar.get'),
+    });
+
+    addImports({
+      name: 'useTripCalendarLink',
+      from: resolve('./runtime/composables/useTripCalendarLink'),
+    });
+
+    addComponent({
+      name: 'TripCalendarButton',
+      filePath: resolve('./runtime/components/TripCalendarButton.vue'),
+    });
   },
 });
```

**/modules/trip-calendar/runtime/components/TripCalendarButton.vue**

```vue
<script setup lang="ts">
/* Imports */
import type { Trip } from '#shared/schemas/trip.schema';

/* Props */
const props = defineProps<{
  /** Reise, die im Kalender landen soll. */
  trip: Pick<Trip, 'id' | 'title'>;
}>();

/* Composables */
const href = useTripCalendarLink(() => props.trip);
</script>

<template>
  <a
    :href="href"
    download
    :aria-label="`In den Kalender: Reise nach ${trip.title}`"
    class="btn-ghost block text-center"
  >
    In den Kalender
  </a>
</template>
```

**/modules/trip-calendar/runtime/composables/useTripCalendarLink.ts**

```ts
/* Imports */
import { computed, type MaybeRefOrGetter, toValue } from 'vue';

import type { Trip } from '#shared/schemas/trip.schema';

/* Composable */

/**
 * @param trip - Reise (nur die ID wird gebraucht)
 * @returns Adresse, z. B. `/api/trips/5/calendar.ics`
 */
export function useTripCalendarLink(trip: MaybeRefOrGetter<Pick<Trip, 'id'>>) {
  return computed(() => `/api/trips/${toValue(trip).id}/calendar.ics`);
}
```

**/modules/trip-calendar/runtime/server/calendar.get.ts**

```ts
/* Imports */
import { createError, defineHandler, getRouterParam, useRuntimeConfig } from 'nuxt/server';

import { getTrip } from '../../../../server/services/trip.service';
import { createCalendarFileName, createTripCalendar } from './create-trip-calendar';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  const trip = Number.isInteger(id) ? await getTrip(id, user.id) : null;
  if (!trip) throw createError({ status: 404, message: 'Diese Reise gibt es nicht mehr.' });

  // Option aus der nuxt.config.ts, vom Modul in die runtimeConfig geschrieben
  const { productName } = useRuntimeConfig().tripCalendar;

  event.res.headers.set('Content-Type', 'text/calendar; charset=utf-8');
  event.res.headers.set(
    'Content-Disposition',
    `attachment; filename="${createCalendarFileName(trip)}"`,
  );
  return createTripCalendar(trip, { productName, createdAt: new Date() });
});
```

</p>
</details>

## 19.3 UI-Komponenten in einen Layer verschieben

1. Verschieben Sie die allgemeinen Bausteine in den Layer `layers/ui`. Behalten Sie dabei die Ordner unter `app` bei:

   | Was | Dateien |
   | --- | --- |
   | Komponenten | `Checkbox`, `EditDeleteActions`, `EmptyState`, `ErrorState`, `FieldShell`, `FormError`, `InputField`, `LoadingState`, `Modal`, `PasswordField`, `SelectField`, `TextAreaField` |
   | Formatierung | `format-coordinates.ts`, `format-duration.ts`, `format-price.ts` |
   | Gestaltung | `app.config.ts`, `assets/css/styles.css` |

2. Erstellen Sie `layers/ui/nuxt.config.ts`. Der Layer bindet sein Stylesheet selbst ein. Entfernen Sie dafür die Zeile `css` aus der `nuxt.config.ts` der Anwendung.
3. Starten Sie `pnpm dev` neu.

**Akzeptanzkriterien**

- [ ] Die Anwendung sieht aus wie vorher, auch Dialoge und Formulare.
- [ ] Sie mussten keine Seite und keine Komponente ändern.
- [ ] `git status` zeigt die Dateien als umbenannt (`git add -A` vorausgesetzt), nicht als gelöscht und neu.
- [ ] `pnpm typecheck` und `pnpm build` laufen ohne Fehler durch.

**Hinweise**

- Layer im Ordner `layers` bindet Nuxt automatisch ein. Komponenten und Funktionen daraus importiert es wie eigene.
- In einem Layer zeigt `~/` auf den Ordner `app` der **Anwendung**. Geben Sie den Pfad zum Stylesheet deshalb mit `fileURLToPath(new URL(…, import.meta.url))` an.
- Legt die Anwendung eine Komponente mit demselben Namen an, gewinnt sie gegen den Layer.
- Dokumentation: [Layer](https://nuxt.com/docs/4.x/getting-started/layers)

<details>
<summary>Show solution</summary>
<p>

```bash
# macOS, Linux, Git Bash
mkdir -p layers/ui/app/components layers/ui/app/utils layers/ui/app/assets/css
git mv app/components/{Checkbox,EditDeleteActions,EmptyState,ErrorState,FieldShell,FormError}.vue layers/ui/app/components/
git mv app/components/{InputField,LoadingState,Modal,PasswordField,SelectField,TextAreaField}.vue layers/ui/app/components/
git mv app/utils/{format-coordinates,format-duration,format-price}.ts layers/ui/app/utils/
git mv app/app.config.ts layers/ui/app/
git mv app/assets/css/styles.css layers/ui/app/assets/css/
```

**/layers/ui/nuxt.config.ts**

```ts
/* Imports */
import { fileURLToPath } from 'node:url';
import { defineNuxtConfig } from 'nuxt/config';

/* Konfiguration */

export default defineNuxtConfig({
  // Absoluter Pfad: `~` zeigt auch im Layer auf den Ordner app/ der App
  css: [fileURLToPath(new URL('./app/assets/css/styles.css', import.meta.url))],
});
```

**/nuxt.config.ts**

```diff
       htmlAttrs: { lang: 'de' },
     },
   },
-  css: ['~/assets/css/styles.css'],
   // Nuxt UI ohne Dark Mode, das Design kennt nur helle Farben
   ui: {
     colorMode: false,
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen origin/solution-19-kalender-export-als-modul-und-ui-komponenten-als-layer-bereitstellen
```
