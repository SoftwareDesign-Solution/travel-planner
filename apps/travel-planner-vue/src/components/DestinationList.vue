<script setup lang="ts" generic="T extends CardDestination & { id: number }">
/**
 * DestinationList – Raster von Reisezielkarten mit Lade-, Fehler- und Leerzustand.
 *
 * @remarks
 * Kapselt die Zustandsanzeige, damit Seiten nur noch Daten und Status übergeben.
 * Pro Eintrag kann über den Scoped Slot `actions` eine Aktionszeile (z. B. „Zur
 * Wishlist“) ergänzt werden, im Leerzustand über den Slot `empty-action` ein Link
 * oder Button. Generisch (`generic="T …"`), damit Katalog und Wishlist ihren
 * eigenen Eintragstyp behalten.
 *
 * @workshop vue-advanced
 */

/* Imports */
import type { CardDestination } from '@/schemas/destination.schema';

import DestinationCard from '@/components/DestinationCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import ErrorState from '@/components/ErrorState.vue';
import LoadingState from '@/components/LoadingState.vue';

/* Props */
withDefaults(
  defineProps<{
    /** Anzuzeigende Reiseziele bzw. Wishlist-Einträge; vor dem ersten Laden `undefined`. */
    destinations: T[] | undefined;
    /** Daten werden zum ersten Mal geladen. */
    isLoading: boolean;
    /** Fehlermeldung beim Laden, sonst `null`. */
    error: string | null;
    /** Überschrift im Fehlerfall. */
    errorTitle?: string;
    /** Überschrift, wenn keine Einträge vorhanden sind. */
    emptyTitle?: string;
    /** Optionaler Text im Leerzustand. */
    emptyDescription?: string;
    /** Link-Ziel des Kartentitels je Eintrag; `undefined` = Titel ohne Link. */
    getLink?: (destination: T) => string | undefined;
  }>(),
  {
    errorTitle: 'Reiseziele konnten nicht geladen werden',
    emptyTitle: 'Noch keine Reiseziele vorhanden',
    // Optionale Props ausdrücklich ohne Wert (vue/require-default-prop)
    emptyDescription: undefined,
    getLink: undefined,
  },
);

/* Emits */
const emit = defineEmits<{
  /** „Erneut versuchen“ im Fehlerzustand. */
  retry: [];
}>();

/* Slots */
const slots = defineSlots<{
  /** Optionale Aktionszeile je Karte (Scoped Slot mit dem Eintrag). */
  actions?: (props: { destination: T }) => unknown;
  /** Optionale Aktion im Leerzustand, z. B. „Ziele entdecken“. */
  'empty-action'?: () => unknown;
}>();
</script>

<template>
  <LoadingState
    v-if="isLoading"
    message="Reiseziele werden geladen …"
  />

  <ErrorState
    v-else-if="error"
    :title="errorTitle"
    :message="error"
    @retry="emit('retry')"
  />

  <EmptyState
    v-else-if="!destinations || destinations.length === 0"
    :title="emptyTitle"
    :description="emptyDescription"
  >
    <!-- Slot nur weiterreichen, wenn die Seite eine Aktion übergibt -->
    <template
      v-if="slots['empty-action']"
      #action
    >
      <slot name="empty-action" />
    </template>
  </EmptyState>

  <ul
    v-else
    class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
  >
    <li
      v-for="destination in destinations"
      :key="destination.id"
      class="grid"
    >
      <DestinationCard
        :destination="destination"
        :to="getLink?.(destination)"
      >
        <template
          v-if="slots.actions"
          #actions
        >
          <slot
            name="actions"
            :destination="destination"
          />
        </template>
      </DestinationCard>
    </li>
  </ul>
</template>
