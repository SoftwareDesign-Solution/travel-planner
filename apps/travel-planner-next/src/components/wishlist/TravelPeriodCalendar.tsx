/**
 * TravelPeriodCalendar – Kalender zum Auswählen eines Zeitraums.
 *
 * @remarks
 * Hülle um `DayPicker` aus `react-day-picker`: Die Bibliothek übernimmt
 * Bereichsauswahl, Tastatur (Pfeiltasten, Bild auf/ab) und Beschriftungen für
 * Screenreader, das Aussehen kommt über `classNames` aus den eigenen Tokens –
 * die mitgelieferte CSS-Datei wird nicht geladen.
 *
 * Nach außen gibt es nur Text im Format `JJJJ-MM-TT` wie im Rest der App; die
 * `Date`-Objekte der Bibliothek bleiben hier.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use client';

/* Imports */
import { type DateRange, DayPicker } from 'react-day-picker';
import { de } from 'react-day-picker/locale';

import { toIsoDate } from '@/utils/iso-date';

/* Interfaces / Types */

/** Auswahl im Kalender; nach dem ersten Klick steht nur der Start fest. */
export interface TravelPeriodSelection {
  startDate?: string;
  endDate?: string;
}

/* Functions */

/** Wandelt `JJJJ-MM-TT` in den Kalendertag der lokalen Zeitzone um (Gegenstück zu `toIsoDate`). */
function toLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/* Props */
export interface TravelPeriodCalendarProps {
  /** Aktuelle Auswahl. */
  value: TravelPeriodSelection;
  /** Wird bei jedem Klick auf einen Tag mit der neuen Auswahl aufgerufen. */
  onChange: (value: TravelPeriodSelection) => void;
  /** Heutiger Tag als `JJJJ-MM-TT`; frühere Tage sind gesperrt. */
  today: string;
}

/* Component */
export function TravelPeriodCalendar({ value, onChange, today }: TravelPeriodCalendarProps) {
  /* Derived Values */
  const todayDate = toLocalDate(today);
  const selected: DateRange | undefined = value.startDate
    ? {
        from: toLocalDate(value.startDate),
        to: value.endDate ? toLocalDate(value.endDate) : undefined,
      }
    : undefined;

  /* Functions / Event Handlers */
  function handleSelect(range: DateRange | undefined) {
    onChange({
      startDate: range?.from && toIsoDate(range.from),
      endDate: range?.to && toIsoDate(range.to),
    });
  }

  /* Render */
  return (
    <DayPicker
      mode="range"
      locale={de}
      selected={selected}
      onSelect={handleSelect}
      // Mindestens eine Nacht; ein Klick bei fertigem Zeitraum beginnt einen neuen
      min={1}
      resetOnSelect
      today={todayDate}
      startMonth={todayDate}
      disabled={{ before: todayDate }}
      defaultMonth={selected?.from ?? todayDate}
      classNames={{
        root: 'w-full',
        months: 'relative',
        month: 'w-full',
        nav: 'absolute inset-x-0 top-0 flex items-center justify-between',
        button_previous:
          'btn-ghost grid size-10 cursor-pointer place-items-center p-0 aria-disabled:cursor-default aria-disabled:opacity-40',
        button_next:
          'btn-ghost grid size-10 cursor-pointer place-items-center p-0 aria-disabled:cursor-default aria-disabled:opacity-40',
        chevron: 'size-4 fill-current',
        month_caption: 'flex h-10 items-center justify-center font-display text-2xl',
        month_grid: 'mt-4 w-full table-fixed border-collapse',
        weekday: 'label-cap py-2 text-center',
        day: 'p-0 py-0.5 text-center',
        day_button:
          'focus-ring h-10 w-full cursor-pointer rounded-lg font-mono text-[13px] hover:bg-teal-soft disabled:cursor-default disabled:hover:bg-transparent',
        today: 'font-bold underline underline-offset-4',
        disabled: 'text-ink-mute opacity-45',
        range_start: '[&>button]:bg-teal [&>button]:text-white [&>button]:hover:bg-teal-dark',
        range_middle: '[&>button]:rounded-none bg-teal-soft text-teal-ink',
        range_end: '[&>button]:bg-teal [&>button]:text-white [&>button]:hover:bg-teal-dark',
      }}
    />
  );
}
