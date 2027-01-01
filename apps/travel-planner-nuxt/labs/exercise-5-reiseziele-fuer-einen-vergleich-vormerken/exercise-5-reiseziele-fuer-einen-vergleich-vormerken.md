- [5. Reiseziele für einen Vergleich vormerken](#5-reiseziele-für-einen-vergleich-vormerken)
  - [5.1 Gemeinsamen Zustand anlegen](#51-gemeinsamen-zustand-anlegen)
  - [5.2 Auswahl anzeigen](#52-auswahl-anzeigen)

Bearbeitungszeit: 30 Minuten

The solution branch for the whole lab is `solution-5-reiseziele-fuer-einen-vergleich-vormerken`

# 5. Reiseziele für einen Vergleich vormerken

In dieser Aufgabe merken sich Besucher Reiseziele für einen Vergleich. Katalog, Detailseite und Kopfzeile greifen auf dieselbe Auswahl zu.

**Ausgangslage**

- Katalog und Detailseite sind fertig. Sie teilen noch keinen Zustand.
- `DestinationCard` hat einen Slot `actions` für Buttons.
- Die Auswahl gilt nur, bis die Seite neu geladen wird. Dauerhaft speichern Sie Reiseziele ab Aufgabe 11 in der Wishlist.

## 5.1 Gemeinsamen Zustand anlegen

1. Erstellen Sie das Composable `app/composables/useComparison.ts`. Es liefert:
   - `ids`, die Liste der vorgemerkten IDs
   - `toggle(id)`, das eine ID hinzufügt oder entfernt
2. Speichern Sie die Liste mit `useState`.

**Akzeptanzkriterien**

- [ ] `useComparison` verwendet einen eindeutigen Schlüssel.
- [ ] Außerhalb der Funktion steht kein `ref`.

**Hinweise**

- Auf dem Server teilen sich alle Besucher ein Modul. Ein `ref` auf oberster Ebene gehört deshalb allen gemeinsam. `useState` legt den Wert für jede Anfrage neu an.
- Ersetzen Sie die Liste durch eine neue, statt sie zu verändern.
- Dokumentation: [useState](https://nuxt.com/docs/4.x/api/composables/use-state), [Gemeinsamer Zustand](https://nuxt.com/docs/4.x/getting-started/state-management), [Zustand über Anfragen hinweg](https://vuejs.org/guide/scaling-up/ssr.html#cross-request-state-pollution)

<details>
<summary>Show solution</summary>
<p>

**/app/composables/useComparison.ts**

```ts
/**
 * Liefert die vorgemerkten Reiseziele; alle Komponenten teilen sich denselben Zustand.
 *
 * @returns IDs der Reiseziele und `toggle` zum Vormerken und Entfernen
 */
export function useComparison() {
  const ids = useState<number[]>('comparison', () => []);

  function toggle(id: number) {
    ids.value = ids.value.includes(id)
      ? ids.value.filter((entry) => entry !== id)
      : [...ids.value, id];
  }

  return { ids, toggle };
}
```

</p>
</details>

## 5.2 Auswahl anzeigen

1. Erstellen Sie die Komponente `CompareButton` mit den Props `id` und `title`. Sie zeigt „Vergleichen“ oder „✓ Im Vergleich“.
2. Setzen Sie den Button auf jede Karte im Katalog und auf die Detailseite unter die Kosten.
3. Zeigen Sie in der Kopfzeile „Vergleich: 2“ an, sobald mindestens ein Ziel vorgemerkt ist.

**Akzeptanzkriterien**

- [ ] Merken Sie Kyoto im Katalog vor, zeigt auch die Detailseite „✓ Im Vergleich“.
- [ ] Die Zahl in der Kopfzeile ändert sich sofort.
- [ ] Ein zweiter Klick entfernt das Ziel wieder.
- [ ] In der Konsole steht keine Warnung zur Hydration.

**Hinweise**

- `aria-pressed` teilt Screenreadern mit, ob der Button gedrückt ist. `aria-label` nennt das Reiseziel, denn „Vergleichen“ steht zwölfmal auf der Seite.
- Dokumentation: [Composables](https://nuxt.com/docs/4.x/directory-structure/app/composables)

<details>
<summary>Show solution</summary>
<p>

**/app/components/AppHeader.vue**

```diff
 <script setup lang="ts">
 /* Composables */
 const { brand } = useAppConfig();
+const { ids: comparisonIds } = useComparison();

 /* Functions */

…

       <!-- flex-wrap: Ohne Anmeldung stehen hier mehrere Buttons, zu breit für kleine Handys -->
       <div class="flex flex-wrap items-center gap-2.5">
+        <p
+          v-if="comparisonIds.length > 0"
+          class="rounded-full bg-teal-soft px-3 py-1 text-[13px] font-medium text-teal-ink"
+        >
+          Vergleich: {{ comparisonIds.length }}
+        </p>
         <button
           type="button"
           class="btn-ghost cursor-pointer"
```

**/app/components/CompareButton.vue**

```vue
<script setup lang="ts">
/* Props */
const props = defineProps<{
  /** ID des Reiseziels. */
  id: number;
  /** Name des Reiseziels für den Screenreader, z. B. „Kyoto“. */
  title: string;
}>();

/* Composables */
const { ids, toggle } = useComparison();

/* Computed Properties */
const isSelected = computed(() => ids.value.includes(props.id));
</script>

<template>
  <button
    type="button"
    :aria-pressed="isSelected"
    :aria-label="`${title} vergleichen`"
    class="btn-ghost w-full cursor-pointer"
    @click="toggle(id)"
  >
    {{ isSelected ? '✓ Im Vergleich' : 'Vergleichen' }}
  </button>
</template>
```

**/app/pages/(main)/destinations/[slug].vue**

```diff
                 </dd>
               </div>
             </dl>
+
+            <div class="mt-6 flex flex-col gap-3">
+                <CompareButton
+                  :id="destination.id"
+                  :title="destination.title"
+                />
+            </div>
           </section>

           <section class="overflow-hidden rounded-xl border border-line bg-white">
```

**/app/pages/(main)/destinations/index.vue**

```diff
             :destination="destination"
             :to="`/destinations/${destination.slug}`"
             :eager="index < 3"
+          >
+            <template #actions>
+              <CompareButton
+                :id="destination.id"
+                :title="destination.title"
               />
+            </template>
+          </DestinationCard>
         </li>
       </ul>
   </section>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-4-reiseziel-detailseiten-fuer-suchmaschinen-optimieren origin/solution-5-reiseziele-fuer-einen-vergleich-vormerken
```
