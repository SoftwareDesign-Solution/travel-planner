<script setup lang="ts">
/**
 * SuggestionCard – einzelner Vorschlag im Seitenpanel.
 *
 * @remarks
 * Nimmt Katalogtreffer und neue Ziele; unterschieden wird am Feld `destination`.
 * Bei neuen Zielen sind Preis und Dauer Schätzungen („ca.“) und können fehlen.
 */

/* Imports */
import type { NewSuggestion } from '#shared/schemas/suggestion.schema';
import type { SuggestionItem } from '~/utils/suggestion-item';

/* Props */
const props = defineProps<{
  /** Katalogtreffer oder neues Ziel. */
  item: SuggestionItem;
}>();

/* Functions */

/** Preis und Dauer eines neuen Ziels; unbekannte Werte werden benannt statt geraten. */
function formatEstimate({ price, duration, durationMax }: NewSuggestion): string {
  const priceText = price === null ? 'Preis unbekannt' : `ca. ${formatPrice(price)}`;
  const durationText =
    duration === null
      ? 'Dauer unbekannt'
      : `ca. ${formatDuration(duration, durationMax ?? undefined)}`;
  return `${priceText} · ${durationText}`;
}

/* Computed Properties */
const place = computed(() => (isExistingHit(props.item) ? props.item.destination : props.item));

const facts = computed(() => {
  if (!isExistingHit(props.item)) return formatEstimate(props.item);
  const { price, duration, durationMax, details } = props.item.destination;
  return [
    formatPrice(price, { from: true }),
    formatDuration(duration, durationMax),
    details.flightTime,
  ].join(' · ');
});
</script>

<template>
  <article class="flex gap-4 rounded-xl border border-line bg-white p-4">
    <img
      v-if="place.imageUrl"
      :src="place.imageUrl"
      alt=""
      class="slot aspect-[4/3] w-24 shrink-0 self-start rounded-lg object-cover"
    >
    <div
      v-else
      class="slot aspect-[4/3] w-24 shrink-0 self-start rounded-lg"
    />
    <div class="min-w-0">
      <h4 class="font-display text-xl leading-tight">
        {{ place.title }}<span class="text-ink-mute">, {{ place.country }}</span>
      </h4>
      <p class="mt-1 font-mono text-[12.5px] text-ink-soft">
        {{ facts }}
      </p>
      <p class="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
        {{ item.reason }}
      </p>
    </div>
  </article>
</template>
