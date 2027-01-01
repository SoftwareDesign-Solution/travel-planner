- [12. Formular für eigene Ziele mit Validierung erstellen](#12-formular-für-eigene-ziele-mit-validierung-erstellen)
  - [12.1 Eingaben auf dem Server prüfen](#121-eingaben-auf-dem-server-prüfen)
  - [12.2 Eigenes Ziel anlegen](#122-eigenes-ziel-anlegen)
  - [12.3 Einträge bearbeiten](#123-einträge-bearbeiten)

Bearbeitungszeit: 40 Minuten

The solution branch for the whole lab is `solution-12-formular-fuer-eigene-ziele-mit-validierung-erstellen`

# 12. Formular für eigene Ziele mit Validierung erstellen

In dieser Aufgabe legen Benutzer eigene Ziele an und bearbeiten ihre Einträge. Formular und Server prüfen die Eingaben mit demselben Schema.

**Ausgangslage**

- Merken und Löschen funktionieren. Die Buttons „+ Ziel hinzufügen“ und „Bearbeiten“ haben noch keine Funktion.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Neu sind das Formular `WishlistEntryForm` und die Auswahl der Reisedauer `DurationPresets`. Bis Sie das Schema in 12.1 angelegt haben, meldet TypeScript dort Fehler.

## 12.1 Eingaben auf dem Server prüfen

1. Ergänzen Sie in `shared/schemas/wishlist.schema.ts` das Schema `wishlistFormSchema`. Alle Meldungen sind deutsch:

   | Feld | Regel |
   | --- | --- |
   | `title`, `country` | nicht leer |
   | `description` | 10 bis 500 Zeichen |
   | `season` | eine der vier Saisons |
   | `tags` | Text mit Kommas, wird zu einer Liste ohne Doppelte; höchstens acht |
   | `price` | Zahl, nicht negativ |
   | `duration` | ganze Zahl, mindestens 1 |
   | `durationMax` | darf fehlen, sonst größer als `duration` |
   | `imageUrl` | leer oder gültige Adresse (`optionalImageUrlSchema`) |

2. Exportieren Sie `WISHLIST_MAX_TAGS` und die Typen `WishlistFormInput` (vor der Umwandlung) und `WishlistFormValues` (danach).
3. Erstellen Sie in `server/utils/validation.ts` die Funktion `readValidatedForm(event, schema)`. Bei ungültigen Eingaben antwortet sie mit dem Status 422, der Meldung „Bitte prüfe deine Eingaben.“ und einer Meldung je Feld.
4. Ergänzen Sie im Service `createOwnWishlistEntry` und `replaceWishlistEntry`.
5. Erweitern Sie `POST /api/wishlist`: Ohne `destinationId` legt der Endpunkt ein eigenes Ziel an. Erstellen Sie `PUT /api/wishlist/<id>`.

**Akzeptanzkriterien**

- [ ] `POST /api/wishlist` mit `{"title":"x"}` liefert den Status 422 und unter `data.fieldErrors` eine Meldung je Feld.
- [ ] Eine Höchstdauer, die nicht länger als die Dauer ist, wird abgelehnt.
- [ ] Das Merken aus dem Katalog funktioniert weiterhin.

**Hinweise**

- Die Prüfung im Browser hilft dem Benutzer. Die Prüfung auf dem Server schützt die Daten, denn eine Anfrage kann auch ohne Ihr Formular kommen.
- Regeln über zwei Felder stehen in `.refine(…)` am Objekt. Mit `path` erscheint die Meldung am richtigen Feld.
- `z.flattenError(fehler)` ordnet die Meldungen den Feldern zu.
- Alles aus `server/utils` importiert Nuxt automatisch.
- **Prisma statt Drizzle:** `create` zum Anlegen und `updateMany` mit `id` und `userId` zum Ändern.
- Dokumentation: [Zod: Refinements](https://zod.dev/api#refinements), [Zod: Transforms](https://zod.dev/api#transforms)

<details>
<summary>Show solution</summary>
<p>

**/shared/schemas/wishlist.schema.ts**

```diff
   .omit({ destinationId: true, userId: true })
   .partial();

+/** Höchstanzahl an Tags je Eintrag. */
+export const WISHLIST_MAX_TAGS = 8;
+
+/**
+ * Formular zum Anlegen und Bearbeiten eines Wishlist-Eintrags.
+ *
+ * @remarks
+ * Enthält nur die Felder der Karte. Tags werden als kommagetrennter Text
+ * eingegeben und zu einer Liste umgewandelt. Leere Zahlenfelder sind `NaN` bzw.
+ * bei der Höchstdauer `undefined`.
+ */
+export const wishlistFormSchema = z
+  .object({
+    title: z.string().trim().min(1, 'Bitte gib einen Titel ein.'),
+    country: z.string().trim().min(1, 'Bitte gib ein Land ein.'),
+    description: z
+      .string()
+      .trim()
+      .min(10, 'Die Beschreibung muss mindestens 10 Zeichen lang sein.')
+      .max(500, 'Die Beschreibung darf höchstens 500 Zeichen lang sein.'),
+    season: z.enum(SEASONS, 'Bitte wähle eine Saison.'),
+    tags: z
+      .string()
+      .transform((value) =>
+        [...new Set(value.split(',').map((tag) => tag.trim()).filter(Boolean))],
+      )
+      .pipe(
+        z.array(z.string()).max(WISHLIST_MAX_TAGS, `Höchstens ${WISHLIST_MAX_TAGS} Tags.`),
+      ),
+    price: z
+      .number({ error: 'Bitte gib einen Preis ein.' })
+      .nonnegative('Der Preis darf nicht negativ sein.'),
+    duration: z
+      .int({ error: 'Bitte gib die Dauer in ganzen Tagen ein.' })
+      .positive('Die Dauer muss mindestens 1 Tag betragen.'),
+    durationMax: z
+      .int({ error: 'Bitte gib die Höchstdauer in ganzen Tagen ein.' })
+      .positive('Die Höchstdauer muss mindestens 1 Tag betragen.')
+      .optional(),
+    imageUrl: z.string().trim().pipe(optionalImageUrlSchema),
+  })
+  .refine((entry) => entry.durationMax === undefined || entry.durationMax > entry.duration, {
+    path: ['durationMax'],
+    message: 'Die Höchstdauer muss länger als die Dauer sein.',
+    // Ohne `when` liefe die Prüfung erst, wenn ALLE Felder gültig sind – der Hinweis
+    // käme dann erst ganz am Ende. So reicht es, dass Dauer und Höchstdauer gültig sind.
+    when: (payload) =>
+      payload.issues.every(
+        (issue) => issue.path?.[0] !== 'duration' && issue.path?.[0] !== 'durationMax',
+      ),
+  });
+
 /* Types */

 export type Wishlist = z.infer<typeof wishlistSchema>;
 export type CreateWishlist = z.infer<typeof createWishlistSchema>;
 export type UpdateWishlist = z.infer<typeof updateWishlistSchema>;
+/** Geprüfte Formularwerte (Tags als Liste). */
+export type WishlistFormValues = z.infer<typeof wishlistFormSchema>;
+/** Rohwerte des Formulars (Tags als Text). */
+export type WishlistFormInput = z.input<typeof wishlistFormSchema>;
```

**/server/api/wishlist/[id].put.ts**

```ts
/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

import { getTestUser } from '../../services/auth.service';
import { replaceWishlistEntry } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const user = await getTestUser();
  const id = Number(getRouterParam(event, 'id'));
  const values = await readValidatedForm(event, wishlistFormSchema);

  const entry = Number.isInteger(id) ? await replaceWishlistEntry(id, user.id, values) : null;
  if (!entry) {
    throw createError({
      status: 404,
      message: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
    });
  }
  return entry;
});
```

**/server/api/wishlist/index.post.ts**

```diff
 /* Imports */
-import { createError, defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server';
+import { createError, defineHandler, readBody, setResponseStatus } from 'nuxt/server';
 import { z } from 'zod';

+import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';
+
 import { getTestUser } from '../../services/auth.service';
-import { addToWishlist } from '../../services/wishlist.service';
+import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';

 /* Schemas */

…
 export default defineHandler(async (event) => {
   const user = await getTestUser();

-  const { destinationId } = await readValidatedBody(event, addDestinationSchema.parse);
+  // Eigener Eintrag aus dem Formular „Ziel hinzufügen“
+  const body: unknown = await readBody(event);
+  if (!(typeof body === 'object' && body !== null && 'destinationId' in body)) {
+    const values = await readValidatedForm(event, wishlistFormSchema);
+    const entry = await createOwnWishlistEntry(values, user.id);
+    setResponseStatus(event, 201);
+    return entry;
+  }
+
+  // Reiseziel aus dem Katalog
+  const { destinationId } = await readValidatedForm(event, addDestinationSchema);
   const entry = await addToWishlist(destinationId, user.id);
   if (!entry) {
     throw createError({ status: 404, message: 'Dieses Reiseziel gibt es nicht mehr.' });
```

**/server/services/wishlist.service.ts**

```diff
 import type {
   CreateWishlist,
   Wishlist,
+  WishlistFormValues,
 } from '#shared/schemas/wishlist.schema';

 import { destinationDetailsSchema, seasonSchema } from '#shared/schemas/destination.schema';
…
 }

 /**
+ * Legt einen eigenen Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
+ *
+ * @param values - Geprüfte Formularwerte (`wishlistFormSchema`)
+ * @param userId - ID des angemeldeten Benutzers
+ * @returns Der angelegte Eintrag
+ */
+export async function createOwnWishlistEntry(
+  values: WishlistFormValues,
+  userId: number,
+): Promise<Wishlist> {
+  const [row] = await db
+    .insert(wishlist)
+    .values({ ...values, userId })
+    .returning();
+  return toWishlist(row);
+}
+
+/**
+ * Ersetzt die Formularfelder eines Eintrags („Bearbeiten“, `PUT`-Semantik).
+ *
+ * @remarks
+ * Alle Formularfelder werden geschrieben; eine geleerte Höchstdauer wird zu
+ * `NULL`. Besitzer und Katalog-Verweis bleiben unverändert.
+ *
+ * @param id - ID des Eintrags
+ * @param userId - ID des angemeldeten Benutzers
+ * @param values - Geprüfte Formularwerte
+ * @returns Geänderter Eintrag; `null`, wenn es ihn nicht gibt oder er einem anderen gehört
+ */
+export async function replaceWishlistEntry(
+  id: number,
+  userId: number,
+  values: WishlistFormValues,
+): Promise<Wishlist | null> {
+  const data = { ...values, durationMax: values.durationMax ?? null };
+
+  const [row] = await db
+    .update(wishlist)
+    .set(data)
+    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
+    .returning();
+  return row ? toWishlist(row) : null;
+}
+
+/**
  * Entfernt einen Eintrag aus der Wishlist.
  *
  * @param id - ID des Eintrags (Wishlist-ID, nicht Katalog-ID)
```

**/server/utils/validation.ts**

```ts
/* Imports */
import type { RequestEvent } from 'nuxt/server';

import { createError, readValidatedBody } from 'nuxt/server';
import { z } from 'zod';

/* Functions */

/**
 * Liest den Body und prüft ihn mit einem Zod-Schema.
 *
 * @param event - Anfrage der Server-Route
 * @param schema - Schema aus `shared/schemas/`
 * @returns Geprüfte Daten; bei Fehlern wirft die Funktion einen `422`-Fehler
 */
export async function readValidatedForm<T extends z.ZodType>(
  event: RequestEvent,
  schema: T,
): Promise<z.infer<T>> {
  const result = await readValidatedBody(event, (body) => schema.safeParse(body));
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error) as { fieldErrors: Record<string, string[]> };
    throw createError({
      status: 422,
      message: 'Bitte prüfe deine Eingaben.',
      data: {
        fieldErrors: Object.fromEntries(
          Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]]),
        ),
      },
    });
  }
  return result.data;
}
```

</p>
</details>

## 12.2 Eigenes Ziel anlegen

1. Sehen Sie sich `WishlistEntryForm` an. Welche Props erwartet das Formular, und wann ruft es `onSubmit` auf?
2. Erstellen Sie `AddWishlistEntryDialog` aus `Modal` und `WishlistEntryForm`. Der Dialog sendet die Werte an `POST /api/wishlist`.
3. Bei Erfolg meldet der Dialog `success` und `close`. Bei einem Fehler bleibt er offen und zeigt die Meldung.
4. Öffnen Sie den Dialog in der Kopfzeile über „+ Ziel hinzufügen“. Nach dem Speichern wechselt die Seite zu `/wishlist`.

**Akzeptanzkriterien**

- [ ] Ein leeres Formular zeigt an jedem Pflichtfeld eine Meldung und sendet nichts.
- [ ] Ein gespeichertes Ziel erscheint in der Wishlist, wenn Sie den Dialog im **Katalog** geöffnet haben.
- [ ] Öffnen Sie den Dialog direkt auf `/wishlist`, erscheint das neue Ziel erst nach dem Neuladen. Das beheben Sie in Aufgabe 13.
- [ ] Escape und ein Klick neben den Dialog schließen ihn.

**Hinweise**

- Das Formular meldet die Eingaben so, wie sie im Feld stehen (`WishlistFormInput`). Der Server wandelt sie um.
- `$fetch` wirft bei jedem Status ab 400 einen Fehler. `toServerErrorMessage` liest daraus die deutsche Meldung.
- Dokumentation: [Vue Hook Form](https://vuehookform.com)

<details>
<summary>Show solution</summary>
<p>

**/app/components/AddWishlistEntryDialog.vue**

```vue
<script setup lang="ts">
/* Imports */
import type { WishlistFormInput } from '#shared/schemas/wishlist.schema';

/* Props */
defineProps<{
  // Dialog geöffnet
  open: boolean;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
  /** Eintrag gespeichert; kommt vor `close`. */
  success: [];
}>();

/* State */

/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Methods */

/** Speichert den Eintrag; bei Erfolg melden und schließen. */
async function handleSubmit(values: WishlistFormInput) {
  formError.value = null;
  try {
    await $fetch('/api/wishlist', { method: 'POST', body: values });
    emit('success');
    emit('close');
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  }
}

/** Schließen und einen alten Fehler verwerfen, damit er beim nächsten Öffnen nicht mehr steht. */
function handleClose() {
  formError.value = null;
  emit('close');
}
</script>

<template>
  <Modal
    :open="open"
    title="Ziel hinzufügen"
    @close="handleClose"
  >
    <WishlistEntryForm
      submit-label="Zur Wishlist hinzufügen"
      :form-error="formError"
      @submit="handleSubmit"
    />
  </Modal>
</template>
```

**/app/components/AppHeader.vue**

```diff
 /* Composables */
 const { brand } = useAppConfig();
 const { ids: comparisonIds } = useComparison();
+
+/* State */
+
+/** Modal „Ziel hinzufügen“ geöffnet. */
+const isAddDialogOpen = ref(false);

 /* Functions */

…
           <button
             type="button"
             class="btn-primary cursor-pointer"
+            @click="isAddDialogOpen = true"
           >
             + Ziel hinzufügen
           </button>
+          <AddWishlistEntryDialog
+            :open="isAddDialogOpen"
+            @success="navigateTo('/wishlist')"
+            @close="isAddDialogOpen = false"
+          />
           <button
             type="button"
             class="btn-ghost cursor-pointer"
```

</p>
</details>

## 12.3 Einträge bearbeiten

1. Ergänzen Sie im Schema die Funktion `toWishlistFormInput(entry)`. Sie macht aus einem Eintrag die Startwerte des Formulars.
2. Erstellen Sie `EditWishlistEntryDialog`. Er bekommt den Eintrag als Prop und ist geöffnet, solange sie nicht `null` ist.
3. Öffnen Sie den Dialog auf der Wishlist-Seite über „Bearbeiten“.

**Akzeptanzkriterien**

- [ ] Das Formular ist mit den Werten des Eintrags gefüllt, auch beim Wechsel zu einem anderen Eintrag.
- [ ] Eine geleerte Höchstdauer ist nach dem Speichern wirklich leer.
- [ ] Der Katalog zeigt nach dem Ändern eines gemerkten Ziels weiterhin den ursprünglichen Titel.

**Hinweise**

- Mit `:key="entry.id"` baut Vue das Formular für jeden Eintrag neu auf. Sonst blieben die alten Startwerte stehen.
- `EditDeleteActions` zeigt „Bearbeiten“ erst mit der Prop `editable` als aktiven Button.

<details>
<summary>Show solution</summary>
<p>

**/shared/schemas/wishlist.schema.ts**

```diff
 export type WishlistFormValues = z.infer<typeof wishlistFormSchema>;
 /** Rohwerte des Formulars (Tags als Text). */
 export type WishlistFormInput = z.input<typeof wishlistFormSchema>;
+
+/* Functions */
+
+/**
+ * Bereitet einen Eintrag als Startwerte für das Bearbeiten-Formular auf.
+ *
+ * @param entry - Vorhandener Wishlist-Eintrag
+ * @returns Formularwerte mit Tags als kommagetrenntem Text
+ */
+export function toWishlistFormInput(entry: Wishlist): WishlistFormInput {
+  return {
+    title: entry.title,
+    country: entry.country,
+    description: entry.description,
+    season: entry.season,
+    tags: entry.tags.join(', '),
+    price: entry.price,
+    duration: entry.duration,
+    durationMax: entry.durationMax,
+    imageUrl: entry.imageUrl,
+  };
+}
```

**/app/components/EditWishlistEntryDialog.vue**

```vue
<script setup lang="ts">
/* Imports */
import {
  toWishlistFormInput,
  type Wishlist,
  type WishlistFormInput,
} from '#shared/schemas/wishlist.schema';

/* Props */
const props = defineProps<{
  /** Zu bearbeitender Eintrag; `null` = Dialog geschlossen. */
  entry: Wishlist | null;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
}>();

/* State */

/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Methods */

/** Speichert die Änderungen; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: WishlistFormInput) {
  if (!props.entry) return;
  formError.value = null;
  try {
    await $fetch(`/api/wishlist/${props.entry.id}`, { method: 'PUT', body: values });
    emit('close');
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  }
}

/** Schließen und einen alten Fehler verwerfen. */
function handleClose() {
  formError.value = null;
  emit('close');
}
</script>

<template>
  <Modal
    :open="entry !== null"
    title="Eintrag bearbeiten"
    @close="handleClose"
  >
    <!-- Neuer Eintrag = neues Formular mit dessen Startwerten -->
    <WishlistEntryForm
      v-if="entry"
      :key="entry.id"
      :default-values="toWishlistFormInput(entry)"
      submit-label="Änderungen speichern"
      :form-error="formError"
      @submit="handleSubmit"
    />
  </Modal>
</template>
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 <script setup lang="ts">
 /* Imports */
 import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
+import type { Wishlist } from '#shared/schemas/wishlist.schema';

 /* Composables */
 useHead({ title: 'Meine Wishlist' });
…
 const removingIds = ref<number[]>([]);
 /** Fehlermeldung beim Entfernen. */
 const removeError = ref<string | null>(null);
+/** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
+const editingEntry = ref<Wishlist | null>(null);

 /* Computed Properties */

…
               <template #actions>
                   <EditDeleteActions
                     :title="entry.title"
+                    editable
                     :deleting="removingIds.includes(entry.id)"
+                    @edit="editingEntry = entry"
                     @delete="handleRemove(entry.id)"
                   />
               </template>
…
         </ul>
       </template>
     </template>
+
+    <EditWishlistEntryDialog
+      :entry="editingEntry"
+      @close="editingEntry = null"
+    />
   </section>
 </template>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-11-crud-funktionen-fuer-die-wishlist-implementieren origin/solution-12-formular-fuer-eigene-ziele-mit-validierung-erstellen
```
