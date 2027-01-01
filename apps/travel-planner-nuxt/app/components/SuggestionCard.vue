<script setup lang="ts">
/**
 * SuggestionCard – einzelner Vorschlag im Seitenpanel.
 *
 * @remarks
 * Nimmt Katalogtreffer und neue Ziele. Beide zeigen Einstufung, Treffer, Warnungen
 * und Begründung; neue Ziele sind auf einen Blick erkennbar: gestrichelter Rahmen,
 * eigenes Label, Bildnachweis und „ca.“ vor den Schätzungen. Weil man sie nicht aus dem
 * Katalog kennt, steht bei ihnen auch die Beschreibung.
 *
 * Die Aktionen kommen über den Slot `actions` hinein (wie bei `DestinationCard`); beim
 * Laden fehlen sie noch.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { Assessment, NewSuggestion } from '#shared/schemas/suggestion.schema';
import type { SuggestionItem } from '~/utils/suggestion-item';

/* Constants */

/** Beschriftung und Farben der Einstufung. */
const FIT_BADGES: Record<Assessment['fit'], { label: string; class: string }> = {
  'sehr gut': { label: 'passt sehr gut', class: 'border-teal bg-teal text-white' },
  gut: { label: 'passt gut', class: 'border-teal-line bg-teal-soft text-teal-ink' },
  'mit Abstrichen': { label: 'mit Abstrichen', class: 'border-line bg-shell text-ink-soft' },
};

/* Props */
const props = defineProps<{
  /** Katalogtreffer oder neues Ziel. */
  item: SuggestionItem;
}>();

/* Slots */
const slots = defineSlots<{
  /** Aktionszeile, z. B. „+ Zur Wishlist“ und „Ausblenden“. */
  actions?: () => unknown;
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
const isNew = computed(() => !isExistingHit(props.item));
const badge = computed(() => FIT_BADGES[props.item.fit]);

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
  <article
    :class="['rounded-xl border bg-white p-4', isNew ? 'border-dashed border-field' : 'border-line']"
  >
    <div class="flex gap-4">
      <img
        v-if="place.imageUrl"
        :src="place.imageUrl"
        alt=""
        class="slot aspect-[4/3] w-24 shrink-0 self-start rounded-lg object-cover"
      >
      <div
        v-else
        class="slot aspect-[4/3] w-24 shrink-0 self-start rounded-lg"
      >
        <span class="rounded bg-white/85 px-1.5 py-0.5 font-mono text-[10.5px] text-teal-ink">
          kein Bild
        </span>
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <h4 class="font-display text-xl leading-tight">
            {{ place.title }}<span class="text-ink-mute">, {{ place.country }}</span>
          </h4>
          <span
            :class="['shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px]', badge.class]"
          >
            {{ badge.label }}
          </span>
        </div>
        <p class="mt-1 font-mono text-[12.5px] text-ink-soft">
          {{ facts }}
        </p>
        <p
          v-if="isNew"
          class="mt-1.5 inline-block rounded bg-shell px-2 py-0.5 font-mono text-[11px] text-ink-soft"
        >
          <span aria-hidden="true">✦ </span>Neu – nicht im Katalog
        </p>
        <ImageSource
          v-if="isNew"
          :image-url="place.imageUrl ?? ''"
          class="mt-1 text-[11px] text-ink-mute"
        />
      </div>
    </div>

    <ul
      v-if="item.matches.length > 0 || item.warnings.length > 0"
      class="mt-3 flex flex-wrap gap-1.5"
      aria-label="Einschätzung"
    >
      <li
        v-for="match in item.matches"
        :key="match"
        class="rounded-full border border-teal-line bg-teal-soft px-2.5 py-0.5 text-[12px] text-teal-ink"
      >
        <span aria-hidden="true">✓ </span>
        <span class="sr-only">Passt: </span>
        {{ match }}
      </li>
      <li
        v-for="warning in item.warnings"
        :key="warning"
        class="rounded-full border border-error-line bg-error-soft px-2.5 py-0.5 text-[12px] text-error-deep"
      >
        <span aria-hidden="true">! </span>
        <span class="sr-only">Achtung: </span>
        {{ warning }}
      </li>
    </ul>

    <p
      v-if="isNew"
      class="mt-3 text-[13.5px] leading-relaxed text-ink"
    >
      {{ place.description }}
    </p>
    <p :class="['text-[13.5px] leading-relaxed text-ink-soft', isNew ? 'mt-1' : 'mt-3']">
      {{ item.reason }}
    </p>

    <div
      v-if="slots.actions"
      class="mt-4"
    >
      <slot name="actions" />
    </div>
  </article>
</template>
