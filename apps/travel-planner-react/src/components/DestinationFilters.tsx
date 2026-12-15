/**
 * DestinationFilters – Filterleiste mit Saison, Sortierung, Suche und Tag-Chips.
 *
 * @remarks
 * Kontrollierte Komponente für Katalog und Wishlist: Den Filterzustand hält die
 * Seite, die Komponente meldet Änderungen über `onFilterChange`. Layout wie im
 * Mockup: eine Karte mit sichtbaren Beschriftungen (Suche, Saison, Sortierung,
 * Sortierrichtung), darunter die Tags („Typen“) – gewählte Tags gefüllt mit „×“.
 * Die Überschrift steht wieder in der Seite (früher: `heading`, auskommentiert).
 */

/* Imports */
// import { type ReactNode, useId } from 'react';
import { useId } from 'react';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
  SORT_DIRECTION_LABELS,
  SORT_FIELD_LABELS,
  SORT_FIELDS,
  type SortField,
} from '@/schemas/destination-filter.schema';
import { type Season, SEASONS } from '@/schemas/destination.schema';

/* Props */
export interface DestinationFiltersProps {
  /** Aktueller Filterzustand. */
  filter: DestinationFilter;
  /** Wird mit dem neuen Filterzustand aufgerufen. */
  onFilterChange: (filter: DestinationFilter) => void;
  /** Auswählbare Tags, z. B. über `collectTags`. */
  availableTags: string[];
  // /** Überschrift und Einleitung der Seite, links neben den Bedienelementen. */
  // heading?: ReactNode;
}

/* Component */
export function DestinationFilters({
  filter,
  onFilterChange,
  availableTags,
  // heading,
}: DestinationFiltersProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  // Eindeutige IDs, damit die Komponente mehrfach auf einer Seite stehen kann
  const id = useId();

  /* Derived Values */
  // Weicht der Filter vom Ausgangszustand ab, wird „Filter zurücksetzen“ angeboten
  const hasActiveFilter =
    filter.search.trim() !== '' ||
    filter.season !== DEFAULT_DESTINATION_FILTER.season ||
    filter.tags.length > 0 ||
    filter.sortField !== DEFAULT_DESTINATION_FILTER.sortField ||
    filter.sortDirection !== DEFAULT_DESTINATION_FILTER.sortDirection;

  /* Functions / Event Handlers */
  function update(changes: Partial<DestinationFilter>) {
    onFilterChange({ ...filter, ...changes });
  }

  function handleSeasonChange(value: string) {
    // Leerer Wert der Auswahl steht für „Alle Saisons“
    update({ season: value === '' ? null : (value as Season) });
  }

  function handleSortDirectionToggle() {
    update({ sortDirection: filter.sortDirection === 'asc' ? 'desc' : 'asc' });
  }

  function handleTagToggle(tag: string) {
    update({
      tags: filter.tags.includes(tag)
        ? filter.tags.filter((selected) => selected !== tag)
        : [...filter.tags, tag],
    });
  }

  function handleReset() {
    onFilterChange(DEFAULT_DESTINATION_FILTER);
  }

  /* Render */
  return (
    <section aria-label="Filter" className="mb-6 rounded-xl border border-line bg-white p-6">
      {/* Vor der Angleichung ans Mockup: Bedienelemente im Seitenkopf neben `heading`
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
        {heading && <div>{heading}</div>}

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <label htmlFor={`${id}-season`} className="sr-only">
            Saison
          </label>
          <select
            id={`${id}-season`}
            value={filter.season ?? ''}
            onChange={(event) => handleSeasonChange(event.target.value)}
            className="field cursor-pointer sm:w-48"
          >
            <option value="">Alle Saisons</option>
            {SEASONS.map((season) => (
              <option key={season} value={season}>
                {season}
              </option>
            ))}
          </select>

          <label htmlFor={`${id}-sort`} className="sr-only">
            Sortieren nach
          </label>
          <select
            id={`${id}-sort`}
            value={filter.sortField}
            onChange={(event) => update({ sortField: event.target.value as SortField })}
            className="field cursor-pointer sm:w-44"
          >
            {SORT_FIELDS.map((field) => (
              <option key={field} value={field}>
                Sortieren: {SORT_FIELD_LABELS[field]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSortDirectionToggle}
            aria-label={`Sortierrichtung: ${SORT_DIRECTION_LABELS[filter.sortDirection]}, umschalten`}
            title={SORT_DIRECTION_LABELS[filter.sortDirection]}
            className="btn-ghost cursor-pointer px-3.5"
          >
            <span aria-hidden="true">{filter.sortDirection === 'asc' ? '↑' : '↓'}</span>
          </button>

          <label htmlFor={`${id}-search`} className="sr-only">
            Ziel suchen
          </label>
          <input
            id={`${id}-search`}
            type="search"
            value={filter.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Ziel suchen"
            className="field sm:w-64"
          />
        </div>
      </header>

      {availableTags.length > 0 && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <ul className="flex flex-wrap gap-2" aria-label="Nach Tags filtern">
            {availableTags.map((tag) => {
              const isSelected = filter.tags.includes(tag);
              return (
                <li key={tag}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleTagToggle(tag)}
                    className={
                      isSelected ? 'chip border-teal bg-teal-soft text-teal-ink' : 'chip'
                    }
                  >
                    {tag}
                  </button>
                </li>
              );
            })}
          </ul>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="focus-ring shrink-0 cursor-pointer rounded py-1.5 text-[13px] font-medium text-teal-ink underline underline-offset-4 hover:text-teal-dark"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
      )}
    </>
  
      */}

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor={`${id}-search`} className="label-cap mb-2 block">
            Suche
          </label>
          <input
            id={`${id}-search`}
            type="search"
            value={filter.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Name, Land oder Beschreibung"
            className="field h-12"
          />
        </div>

        <div>
          <label htmlFor={`${id}-season`} className="label-cap mb-2 block">
            Saison
          </label>
          <select
            id={`${id}-season`}
            value={filter.season ?? ''}
            onChange={(event) => handleSeasonChange(event.target.value)}
            className="field h-12 cursor-pointer"
          >
            <option value="">Alle Saisons</option>
            {SEASONS.map((season) => (
              <option key={season} value={season}>
                {season}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${id}-sort`} className="label-cap mb-2 block">
            Sortierung
          </label>
          <select
            id={`${id}-sort`}
            value={filter.sortField}
            onChange={(event) => update({ sortField: event.target.value as SortField })}
            className="field h-12 cursor-pointer"
          >
            {SORT_FIELDS.map((field) => (
              <option key={field} value={field}>
                {SORT_FIELD_LABELS[field]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSortDirectionToggle}
          aria-label={`Sortierrichtung: ${SORT_DIRECTION_LABELS[filter.sortDirection]}, umschalten`}
          title={SORT_DIRECTION_LABELS[filter.sortDirection]}
          className="btn-ghost h-12 cursor-pointer px-4 text-[15px]"
        >
          <span aria-hidden="true">{filter.sortDirection === 'asc' ? '↑' : '↓'}</span>
        </button>
      </div>

      {(availableTags.length > 0 || hasActiveFilter) && (
        <div className="mt-5 flex items-start gap-4">
          {availableTags.length > 0 && (
            <>
              <span aria-hidden="true" className="label-cap shrink-0 pt-2.5">
                Typen
              </span>
              <ul className="flex flex-1 flex-wrap gap-2" aria-label="Nach Tags filtern">
                {availableTags.map((tag) => {
                  const isSelected = filter.tags.includes(tag);
                  return (
                    <li key={tag}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleTagToggle(tag)}
                        className={
                          isSelected
                            ? 'chip border-coral bg-coral text-white hover:border-coral-deep hover:bg-coral-deep hover:text-white'
                            : 'chip'
                        }
                      >
                        {tag}
                        {/* „×“ nur als Hinweis „abwählbar“; der Name bleibt der Tag */}
                        {isSelected && (
                          <span aria-hidden="true" className="ml-1.5">
                            ×
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="focus-ring ml-auto shrink-0 cursor-pointer rounded py-1.5 text-[13px] font-medium text-teal-ink underline underline-offset-4 hover:text-teal-dark"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
      )}
    </section>
  );
}
