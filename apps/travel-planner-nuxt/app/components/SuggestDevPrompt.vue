<script setup lang="ts">
/**
 * SuggestDevPrompt – Tab „Prompt“ der Entwickleransicht beim Provider `llm`.
 *
 * @remarks
 * System-Prompt und Nutzer-Nachricht im Klartext, vom Katalog nur den Umfang.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestDebug } from '#shared/schemas/suggestion.schema';

/* Constants */
const integerFormat = new Intl.NumberFormat('de-DE');

/* Props */
const props = defineProps<{
  /** Prompt und Einstellungen des Modellaufrufs. */
  debug: Extract<SuggestDebug, { kind: 'prompt' }>;
}>();

/* Functions */

/** Geschätzter Umfang, z. B. „≈ 1.250 Tokens“. */
function formatTokens(count: number): string {
  return `≈ ${integerFormat.format(count)} Tokens`;
}

/* Computed Properties */
const metrics = computed(() => ({
  model: props.debug.model,
  maxTokens: integerFormat.format(props.debug.maxTokens),
  schema: props.debug.schema,
  input: formatTokens(props.debug.inputTokensEstimate),
}));

/** Abschnitte des Prompts mit Rolle und geschätztem Umfang. */
const parts = computed(() => {
  const { system, user } = props.debug;
  return [
    { role: 'SYSTEM', class: 'bg-coral', text: system, info: formatTokens(estimateTokens(system)) },
    {
      role: 'NUTZER',
      class: 'bg-teal',
      text: user,
      info: `${formatTokens(estimateTokens(user))} + Katalog`,
    },
  ];
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex justify-end">
      <CopyButton
        label="Prompt kopieren"
        :text="`${debug.system}\n\n${debug.user}`"
      />
    </div>
    <dl class="grid grid-cols-2 gap-x-4 gap-y-2.5">
      <div
        v-for="(value, name) in metrics"
        :key="name"
        class="min-w-0"
      >
        <dt class="text-paper/60">
          {{ name }}
        </dt>
        <dd class="break-words">
          {{ value }}
        </dd>
      </div>
    </dl>
    <section
      v-for="part in parts"
      :key="part.role"
    >
      <h4 class="flex items-center gap-2">
        <span :class="['rounded px-1.5 py-0.5 text-white', part.class]">{{ part.role }}</span>
        <span class="text-paper/60">{{ part.info }}</span>
      </h4>
      <p class="mt-2 whitespace-pre-wrap leading-relaxed">
        {{ part.text }}
      </p>
    </section>
    <p class="flex justify-between gap-4 rounded-lg border border-paper/25 px-3 py-2">
      <span>Katalog-Auszug · {{ debug.catalogCount }} Ziele</span>
      <span class="text-paper/60">{{ formatTokens(debug.catalogExcerptTokens) }}</span>
    </p>
    <p class="text-paper/60">
      API-Schlüssel und Header werden nie angezeigt.
    </p>
  </div>
</template>
