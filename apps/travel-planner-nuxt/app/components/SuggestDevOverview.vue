<script setup lang="ts">
/**
 * SuggestDevOverview – Tab „Übersicht“ der Entwickleransicht.
 *
 * @remarks
 * Umschalter für die nächste Anfrage, Kennzahlen der letzten, die Begründung je
 * Treffer und die Lücken in neuen Zielen. Feldnamen stehen absichtlich so da wie im
 * Schema, damit man sie im Code wiederfindet.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type {
  SuggestInfo,
  SuggestMode,
  SuggestProvider,
  SuggestResponse,
} from '#shared/schemas/suggestion.schema';
import type { SuggestSelection } from '~/utils/suggestions-reducer';

import {
  PROVIDER_MODES,
  SUGGEST_MODES,
  SUGGEST_PROVIDERS,
} from '#shared/schemas/suggestion.schema';

/* Props */
const props = defineProps<{
  /** Letzte Antwort, soweit bekannt; `null` vor der ersten Anfrage. */
  data: Partial<SuggestResponse> | null;
  /** Angaben des Servers; `null`, solange sie laden. */
  info: SuggestInfo | null;
  /** Auswahl für die nächste Anfrage. */
  selection: Required<SuggestSelection> | null;
}>();

/* Emits */
const emit = defineEmits<{
  /** Datenquelle gewechselt. */
  changeMode: [mode: SuggestMode];
  /** Provider gewechselt. */
  changeProvider: [provider: SuggestProvider];
}>();

/* Computed Properties */
const suggestions = computed(() => props.data?.suggestions ?? []);

const reasons = computed(() => [
  ...(props.data?.existing ?? []).map(({ destination, reason }) => ({
    name: `#${destination.id} ${destination.slug}`,
    reason,
  })),
  ...suggestions.value.map(({ title, reason }) => ({ name: `new: ${title}`, reason })),
]);

const metrics = computed(() => {
  const { data } = props;
  return (
    data && {
      provider: data.provider,
      model: data.model,
      mode: data.mode,
      durationMs: data.durationMs,
      evidence: data.evidence,
      research: data.research && `${data.research.length} Zeichen`,
      existing: data.existing?.length ?? 0,
      suggestions: suggestions.value.length,
      sources: data.sources?.length,
    }
  );
});

/** Verbrauch je Schritt, z. B. „Katalogsuche: 2910 → 412“. */
const usageText = computed(
  () =>
    props.data?.usage
      ?.map(
        ({ label, inputTokens, outputTokens }) =>
          `${label}: ${inputTokens ?? '?'} → ${outputTokens ?? '?'}`,
      )
      .join(', ') || '–',
);

/* Functions */
function isModeAvailable(mode: SuggestMode): boolean {
  return props.selection !== null && PROVIDER_MODES[props.selection.provider].includes(mode);
}

function isProviderAvailable(provider: SuggestProvider): boolean {
  return props.info?.availableProviders.includes(provider) ?? false;
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2">
      <SegmentedField
        label="Datenquelle"
        :options="SUGGEST_MODES"
        :value="selection?.mode"
        :is-available="isModeAvailable"
        @change="emit('changeMode', $event)"
      />
      <SegmentedField
        label="Provider"
        :options="SUGGEST_PROVIDERS"
        :value="selection?.provider"
        :is-available="isProviderAvailable"
        @change="emit('changeProvider', $event)"
      />
      <p class="text-paper/60">
        Gilt ab der nächsten Anfrage.
        <template v-if="selection?.provider === 'rules'">
          „rules“ berücksichtigt den Wunsch nicht.
        </template>
      </p>
    </div>

    <dl
      v-if="metrics"
      class="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3"
    >
      <div
        v-for="(value, name) in metrics"
        :key="name"
        class="min-w-0"
      >
        <dt class="text-paper/60">
          {{ name }}
        </dt>
        <!-- undefined: noch nicht angekommen; null: vom Provider so geliefert -->
        <dd :class="['break-words', { 'text-paper/55': value === undefined || value === null }]">
          {{ value === null ? 'null' : (value ?? '…') }}
        </dd>
      </div>
      <div class="col-span-full">
        <dt class="text-paper/60">
          usage (Eingabe → Ausgabe in Tokens)
        </dt>
        <dd>{{ usageText }}</dd>
      </div>
    </dl>

    <div v-if="reasons.length > 0">
      <h4 class="text-paper/60">
        reason je Treffer
      </h4>
      <ul class="mt-1.5 flex flex-col gap-1">
        <li
          v-for="{ name, reason } in reasons"
          :key="name"
          class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3"
        >
          <span class="truncate">{{ name }}</span>
          <span
            class="truncate text-paper/75"
            :title="reason"
          >{{ reason }}</span>
        </li>
      </ul>
    </div>

    <div
      v-if="suggestions.length > 0"
      class="rounded-lg border border-paper/25 p-3"
    >
      <h4 class="text-paper/60">
        Lücken in neuen Zielen
      </h4>
      <ul class="mt-1 flex flex-col gap-1">
        <li
          v-for="suggestion in suggestions"
          :key="getSuggestionKey(suggestion)"
        >
          {{ suggestion.title }}: {{ getMissingFields(suggestion).join(', ') || 'keine' }}
        </li>
      </ul>
    </div>
  </div>
</template>
