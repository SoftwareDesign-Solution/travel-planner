<script setup lang="ts">
/**
 * SuggestDevView – einklappbare Entwickleransicht im Seitenpanel.
 *
 * @remarks
 * Der Travel Planner ist ein Schulungsprojekt: Die Ansicht ist immer da, kein
 * Feature-Flag und keine Rolle. In einer echten App gehört so etwas nicht vor Benutzer.
 *
 * `<details>` bringt Auf- und Zuklappen samt Tastatur mit. Nach jedem Öffnen des Panels
 * ist die Ansicht eingeklappt. Bei den Tabs wechseln die Pfeiltasten, nur der aktive Tab
 * liegt in der Tab-Reihenfolge.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestResponse } from '#shared/schemas/suggestion.schema';
import type { Suggestions } from '~/composables/useSuggestions';

/* Constants */
const TABS = ['overview', 'debug', 'raw'] as const;

const secondsFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

/* Interfaces / Types */
type Tab = (typeof TABS)[number];

/* Props */
const props = defineProps<{
  /** Zustand und Aktionen aus `useSuggestions`. */
  suggestions: Suggestions;
}>();

/* Composables */
const id = useId();

/* State */
const activeTab = ref<Tab>('overview');

/* Computed Properties */

/** Letzte Antwort, soweit der Zustand sie kennt. */
const data = computed<Partial<SuggestResponse> | null>(() => {
  const { state } = props.suggestions;
  switch (state.status) {
    case 'loading':
      return state.partial;
    case 'results':
      return state.data;
    case 'error':
      return state.debug ?? null;
    default:
      return null;
  }
});

// Vor der ersten Anfrage zeigt die Kopfzeile, was als Nächstes gilt
const provider = computed(() => data.value?.provider ?? props.suggestions.selection?.provider);
const mode = computed(() => data.value?.mode ?? props.suggestions.selection?.mode);

/** Rechter Teil der Kopfzeile nach Provider und Datenquelle. */
const statusText = computed(() => {
  const { status } = props.suggestions.state;
  if (status === 'loading') return 'läuft …';
  const durationMs = data.value?.durationMs;
  const duration = durationMs === undefined ? undefined : formatMs(durationMs);
  if (status === 'error') return duration ? `Fehler nach ${duration}` : 'Fehler';
  if (status === 'limit') return 'Tageslimit';
  return duration ?? 'noch keine Anfrage';
});

const summary = computed(() =>
  [provider.value, mode.value, statusText.value].filter(Boolean).join(' · '),
);

const tabs = computed<{ tab: Tab; label: string }[]>(() => [
  { tab: 'overview', label: 'Übersicht' },
  { tab: 'debug', label: provider.value === 'rules' ? 'Berechnung' : 'Prompt' },
  { tab: 'raw', label: 'Rohantwort' },
]);

const json = computed(() => JSON.stringify(data.value, null, 2));

/* Functions */

/** Dauer, z. B. „4 ms“ oder „3,8 s“. */
function formatMs(durationMs: number): string {
  return durationMs < 1000 ? `${durationMs} ms` : `${secondsFormat.format(durationMs / 1000)} s`;
}

/** Wechselt mit den Pfeiltasten zum Nachbarn, am Rand geht es vorn bzw. hinten weiter. */
function moveTab(step: 1 | -1) {
  const nextTab = TABS[(TABS.indexOf(activeTab.value) + step + TABS.length) % TABS.length];
  if (!nextTab) return;
  activeTab.value = nextTab;
  document.getElementById(`${id}-tab-${nextTab}`)?.focus();
}
</script>

<template>
  <details class="group bg-ink font-mono text-[12px] text-paper">
    <summary
      class="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-paper [&::-webkit-details-marker]:hidden"
    >
      <span class="shrink-0 text-[13px]">
        <span
          aria-hidden="true"
          class="mr-2 inline-block group-open:rotate-90"
        >▸</span>
        Entwickleransicht
      </span>
      <span
        :class="[
          'truncate',
          suggestions.state.status === 'error' ? 'text-error-line' : 'text-paper/65',
        ]"
      >
        {{ summary }}
      </span>
    </summary>

    <div
      role="tablist"
      aria-label="Entwickleransicht"
      class="flex gap-1 border-t border-paper/15 px-5 py-2"
      @keydown.left.prevent="moveTab(-1)"
      @keydown.right.prevent="moveTab(1)"
    >
      <button
        v-for="{ tab, label } in tabs"
        :id="`${id}-tab-${tab}`"
        :key="tab"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab"
        :aria-controls="`${id}-panel`"
        :tabindex="activeTab === tab ? 0 : -1"
        class="cursor-pointer rounded-md px-2.5 py-1 text-paper/65 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper aria-selected:bg-paper/15 aria-selected:text-paper"
        @click="activeTab = tab"
      >
        {{ label }}
      </button>
    </div>

    <!-- Eigener Scrollbereich, damit die Vorschläge darüber sichtbar bleiben; relative wie im Modal -->
    <div
      :id="`${id}-panel`"
      role="tabpanel"
      :aria-labelledby="`${id}-tab-${activeTab}`"
      tabindex="0"
      class="relative max-h-[38dvh] overflow-y-auto overscroll-contain border-t border-paper/15 px-6 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-paper"
    >
      <SuggestDevOverview
        v-if="activeTab === 'overview'"
        :data="data"
        :info="suggestions.info"
        :selection="suggestions.selection"
        @change-mode="suggestions.selectMode"
        @change-provider="suggestions.selectProvider"
      />
      <p
        v-else-if="!data || (activeTab === 'debug' && !data.debug)"
        class="text-paper/75"
      >
        Noch keine Daten.
      </p>
      <template v-else-if="activeTab === 'debug'">
        <SuggestDevPrompt
          v-if="data.debug?.kind === 'prompt'"
          :debug="data.debug"
        />
        <SuggestDevRules
          v-else-if="data.debug?.kind === 'rules'"
          :debug="data.debug"
        />
        <p v-else>
          Feste Testantwort – kein Prompt, keine Berechnung.
        </p>
      </template>
      <div
        v-else
        class="flex flex-col gap-3"
      >
        <div class="flex justify-end">
          <CopyButton
            label="JSON kopieren"
            :text="json"
          />
        </div>
        <JsonView :json="json" />
      </div>
    </div>
  </details>
</template>
