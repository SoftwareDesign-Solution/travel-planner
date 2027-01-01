<script setup lang="ts">
/**
 * TravelPeriodCalendar – Kalender zum Auswählen eines Zeitraums.
 *
 * @remarks
 * Hülle um `RangeCalendar` aus `reka-ui`: Die Bibliothek übernimmt Bereichsauswahl,
 * Tastatur (Pfeiltasten, Bild auf/ab) und Beschriftungen für Screenreader. Sie bringt
 * kein Aussehen mit; das Markup setzen wir aus ihren Bausteinen zusammen und gestalten
 * es mit den eigenen Tokens (Next.js: `react-day-picker` mit `classNames`).
 *
 * Nach außen gibt es nur Text im Format `JJJJ-MM-TT` wie im Rest der App. Die
 * Bibliothek rechnet mit `CalendarDate` aus `@internationalized/date`, einem
 * Kalendertag ohne Uhrzeit und Zeitzone; beides bleibt hier.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { DateRange, DateValue } from 'reka-ui';

import { parseDate } from '@internationalized/date';
import {
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
} from 'reka-ui';

import type { TravelPeriodSelection } from '#shared/schemas/travel-period.schema';

/* Props */
const props = defineProps<{
  /** Heutiger Tag als `JJJJ-MM-TT`; frühere Tage sind gesperrt. */
  today: string;
}>();

/* Model */

/** Aktuelle Auswahl; ändert sich bei jedem Klick auf einen Tag. */
const selection = defineModel<TravelPeriodSelection>({ required: true });

/* Constants */
const NAV_BUTTON_CLASS =
  'btn-ghost grid size-10 cursor-pointer place-items-center p-0 disabled:cursor-default disabled:opacity-40';

/* Computed Properties */

/** Auswahl für die Bibliothek. */
const range = computed<DateRange>(() => ({
  start: selection.value.startDate ? parseDate(selection.value.startDate) : undefined,
  end: selection.value.endDate ? parseDate(selection.value.endDate) : undefined,
}));

/* Methods */
function handleSelect({ start, end }: DateRange) {
  const startDate = start?.toString();
  const endDate = end?.toString();
  // Mindestens eine Nacht: Ein zweiter Klick auf denselben Tag ist noch kein Zeitraum
  selection.value = { startDate, endDate: endDate === startDate ? undefined : endDate };
}

/** Aussehen eines Tages je nach Auswahl. */
function dayClass(day: DateValue): string[] {
  const isoDate = day.toString();
  const { startDate, endDate } = selection.value;
  const classes: string[] = [];

  if (isoDate === startDate || isoDate === endDate) {
    classes.push('rounded-lg bg-teal text-white hover:bg-teal-dark');
  } else if (startDate && endDate && isoDate > startDate && isoDate < endDate) {
    classes.push('bg-teal-soft text-teal-ink');
  } else {
    // `data-highlighted`: Vorschau, solange das Ende noch fehlt
    classes.push('rounded-lg hover:bg-teal-soft data-highlighted:bg-teal-soft');
  }
  if (isoDate === props.today) classes.push('font-bold underline underline-offset-4');
  return classes;
}
</script>

<template>
  <RangeCalendarRoot
    v-slot="{ grid, weekDays }"
    :model-value="range"
    :default-placeholder="parseDate(selection.startDate ?? today)"
    :min-value="parseDate(today)"
    :week-starts-on="1"
    weekday-format="short"
    locale="de-DE"
    calendar-label="Reisezeitraum"
    class="relative w-full"
    @update:model-value="handleSelect"
  >
    <RangeCalendarHeader class="flex items-center justify-between">
      <RangeCalendarPrev
        aria-label="Zum vorherigen Monat"
        :class="NAV_BUTTON_CLASS"
      >
        <span aria-hidden="true">‹</span>
      </RangeCalendarPrev>
      <RangeCalendarHeading class="font-display text-2xl" />
      <RangeCalendarNext
        aria-label="Zum nächsten Monat"
        :class="NAV_BUTTON_CLASS"
      >
        <span aria-hidden="true">›</span>
      </RangeCalendarNext>
    </RangeCalendarHeader>

    <RangeCalendarGrid
      v-for="month in grid"
      :key="month.value.toString()"
      class="mt-4 w-full table-fixed border-collapse"
    >
      <RangeCalendarGridHead>
        <RangeCalendarGridRow>
          <RangeCalendarHeadCell
            v-for="weekDay in weekDays"
            :key="weekDay"
            class="label-cap py-2 text-center"
          >
            {{ weekDay }}
          </RangeCalendarHeadCell>
        </RangeCalendarGridRow>
      </RangeCalendarGridHead>
      <RangeCalendarGridBody>
        <RangeCalendarGridRow
          v-for="(week, index) in month.rows"
          :key="index"
        >
          <RangeCalendarCell
            v-for="day in week"
            :key="day.toString()"
            :date="day"
            class="p-0 py-0.5 text-center"
          >
            <!-- Tage der Nachbarmonate bleiben unsichtbar, halten aber ihren Platz -->
            <RangeCalendarCellTrigger
              :day="day"
              :month="month.value"
              class="focus-ring grid h-10 w-full cursor-pointer place-items-center font-mono text-[13px] data-disabled:cursor-default data-disabled:bg-transparent data-disabled:text-ink-mute data-disabled:opacity-45 data-outside-view:invisible"
              :class="dayClass(day)"
            />
          </RangeCalendarCell>
        </RangeCalendarGridRow>
      </RangeCalendarGridBody>
    </RangeCalendarGrid>
  </RangeCalendarRoot>
</template>
