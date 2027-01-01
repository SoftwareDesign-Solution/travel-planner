<script setup lang="ts">
/**
 * SuggestionsPanel – Seitenpanel „KI-Vorschläge“ mit allen Ansichten.
 *
 * @remarks
 * Zeigt je nach `state.status` die passende Ansicht (Mockup `docs/mockup/ki-*.png`):
 * Start, Laden, Ergebnisse, Fehler oder Tageslimit. Die Buttons der Ansichten
 * stehen im Fuß des Panels und bleiben beim Scrollen sichtbar, ebenso die
 * Entwickleransicht {@link SuggestDevView}, die es in jeder Ansicht gibt.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { NewSuggestion } from '#shared/schemas/suggestion.schema';
import type { Suggestions } from '~/composables/useSuggestions';

/* Props */
const props = defineProps<{
  /** Panel geöffnet. */
  open: boolean;
  /** Zustand und Aktionen aus `useSuggestions`. */
  suggestions: Suggestions;
}>();

/* Emits */
const emit = defineEmits<{
  /** Panel schließen; der Zustand bleibt erhalten. */
  close: [];
  /** Neues Ziel im Formular prüfen. */
  review: [suggestion: NewSuggestion];
}>();

/* Composables */
const formId = useId();
const contentRef = useTemplateRef<HTMLDivElement>('content');

/* Computed Properties */

/** Verbrauch des Tageslimits, z. B. „ · 2 von 5 heute“. */
const usageText = computed(() => {
  const { info } = props.suggestions;
  return info ? ` · ${info.dailyLimit - info.remainingToday} von ${info.dailyLimit} heute` : '';
});

/* Watchers */

// Beim Wechsel der Ansicht verschwindet der geklickte Button und mit ihm der Fokus.
// In den Inhalt setzen, damit Tastatur und Screenreader im Panel bleiben
watch(
  () => [props.open, props.suggestions.state.status],
  () => {
    if (props.open && document.activeElement === document.body) contentRef.value?.focus();
  },
  { flush: 'post' },
);
</script>

<template>
  <Modal
    :open="open"
    title="KI-Vorschläge"
    subtitle="Passend zu deiner Wishlist"
    placement="side"
    @close="emit('close')"
  >
    <div
      ref="content"
      tabindex="-1"
      class="outline-none"
    >
      <SuggestionsStartForm
        v-if="suggestions.state.status === 'start'"
        :id="formId"
        :wish="suggestions.wish"
        :selection="suggestions.selection"
        @update:wish="suggestions.setWish"
        @change-mode="suggestions.selectMode"
        @submit="suggestions.submit"
      />
      <SuggestionsLoading
        v-else-if="suggestions.state.status === 'loading'"
        :partial="suggestions.state.partial"
      />
      <SuggestionsResults
        v-else-if="suggestions.state.status === 'results'"
        :data="suggestions.state.data"
        :snapshot="suggestions.snapshot"
        :is-hidden="suggestions.isHidden"
        @adjust="suggestions.reset"
      >
        <template #actions="{ item }">
          <SuggestionActions
            :item="item"
            :added="suggestions.isAdded(item)"
            @added="suggestions.markAsAdded(item)"
            @review="emit('review', $event)"
            @hide="suggestions.hide(item)"
          />
        </template>
      </SuggestionsResults>
      <SuggestionsError
        v-else-if="suggestions.state.status === 'error'"
        :message="suggestions.state.message"
        @retry="suggestions.retry"
      />
      <SuggestionsLimit
        v-else
        :daily-limit="suggestions.info?.dailyLimit"
        @navigate="emit('close')"
      />
    </div>

    <template #footer>
      <!-- Anders als in React braucht es keine eigenen `key`s: Vue erzeugt für jeden Zweig von
           v-if/v-else-if ein neues Element, aus „Abbrechen“ wird nie der Absende-Button -->
      <div
        v-if="suggestions.state.status === 'start'"
        class="px-6 py-5"
      >
        <button
          type="submit"
          :form="formId"
          :disabled="!suggestions.selection"
          class="btn-primary w-full cursor-pointer py-3.5 text-[15px] disabled:cursor-wait disabled:opacity-60"
        >
          <span aria-hidden="true">✦ </span>Vorschläge holen
        </button>
      </div>
      <div
        v-else-if="suggestions.state.status === 'loading'"
        class="px-6 py-5"
      >
        <button
          type="button"
          class="btn-ghost w-full cursor-pointer py-3"
          @click="suggestions.reset"
        >
          Abbrechen
        </button>
      </div>

      <!-- In den Ergebnissen steht der Hinweis ganz unten, sonst gehört der Button zum Inhalt -->
      <SuggestDevView :suggestions="suggestions" />

      <div
        v-if="suggestions.state.status === 'results'"
        class="flex items-center justify-between gap-4 border-t border-line bg-shell px-6 py-4"
      >
        <p class="font-mono text-[11.5px] leading-relaxed text-ink-mute">
          KI kann sich irren · neue Ziele bitte prüfen{{ usageText }}
        </p>
        <button
          type="button"
          :disabled="!suggestions.selection"
          class="btn-ghost shrink-0 cursor-pointer"
          @click="suggestions.refresh"
        >
          <span aria-hidden="true">↻ </span>Neue Vorschläge
        </button>
      </div>
    </template>
  </Modal>
</template>
