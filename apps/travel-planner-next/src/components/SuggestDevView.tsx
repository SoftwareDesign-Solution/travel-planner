/**
 * SuggestDevView – einklappbare Entwickleransicht im Seitenpanel.
 *
 * @remarks
 * Der Travel Planner ist ein Schulungsprojekt: Die Ansicht ist immer da, kein
 * Feature-Flag und keine Rolle. In einer echten App gehört so etwas nicht vor Benutzer.
 *
 * `<details>` bringt Auf- und Zuklappen samt Tastatur mit. Der Zustand steht im
 * `localStorage`; gelesen wird er beim ersten Rendern, denn das Panel wird erst im
 * Browser geöffnet. Bei den Tabs wechseln die Pfeiltasten, nur der aktive Tab liegt
 * in der Tab-Reihenfolge.
 */

'use client';

/* Imports */
import { type KeyboardEvent, useId, useState } from 'react';

import type { Suggestions } from '@/hooks/useSuggestions';
import type { SuggestResponse } from '@/schemas/suggestion.schema';

import { readStorage, writeStorage } from '@/utils/local-storage';

import { CopyButton } from './CopyButton';
import { JsonView } from './JsonView';
import { SuggestDevDebug } from './SuggestDevDebug';
import { SuggestDevOverview } from './SuggestDevOverview';

/* Constants */

/** Schlüssel im `localStorage`: `true`, wenn aufgeklappt. */
const OPEN_STORAGE_KEY = 'travel-planner:suggest-dev-open';

const TABS = ['overview', 'debug', 'raw'] as const;

const secondsFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

/* Interfaces / Types */
type Tab = (typeof TABS)[number];

/* Functions */

/** Letzte Antwort, soweit der Zustand sie kennt. */
function getData(state: Suggestions['state']): Partial<SuggestResponse> | null {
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
}

/** Dauer, z. B. „4 ms“ oder „3,8 s“. */
function formatMs(durationMs: number): string {
  return durationMs < 1000 ? `${durationMs} ms` : `${secondsFormat.format(durationMs / 1000)} s`;
}

/** Rechter Teil der Kopfzeile nach Provider und Datenquelle. */
function getStatusText({ status }: Suggestions['state'], durationMs?: number): string {
  if (status === 'loading') return 'läuft …';
  const duration = durationMs === undefined ? undefined : formatMs(durationMs);
  if (status === 'error') return duration ? `Fehler nach ${duration}` : 'Fehler';
  if (status === 'limit') return 'Tageslimit';
  return duration ?? 'noch keine Anfrage';
}

/* Props */
export interface SuggestDevViewProps {
  /** Zustand und Aktionen aus `useSuggestions`. */
  suggestions: Suggestions;
}

/* Component */
export function SuggestDevView({ suggestions }: SuggestDevViewProps) {
  /* Hooks */
  const id = useId();
  const { state, info, selection } = suggestions;

  /* State */
  const [isOpen, setIsOpen] = useState(() => readStorage(OPEN_STORAGE_KEY) === 'true');
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  /* Derived Values */
  const data = getData(state);
  // Vor der ersten Anfrage zeigt die Kopfzeile, was als Nächstes gilt
  const provider = data?.provider ?? selection?.provider;
  const mode = data?.mode ?? selection?.mode;
  const summary = [provider, mode, getStatusText(state, data?.durationMs)]
    .filter(Boolean)
    .join(' · ');
  const tabLabels: Record<Tab, string> = {
    overview: 'Übersicht',
    debug: provider === 'rules' ? 'Berechnung' : 'Prompt',
    raw: 'Rohantwort',
  };

  /* Functions / Event Handlers */
  function handleToggle(nextIsOpen: boolean) {
    setIsOpen(nextIsOpen);
    writeStorage(OPEN_STORAGE_KEY, String(nextIsOpen));
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const nextTab = TABS[(TABS.indexOf(activeTab) + step + TABS.length) % TABS.length];
    setActiveTab(nextTab);
    document.getElementById(`${id}-tab-${nextTab}`)?.focus();
  }

  /** Inhalt des aktiven Tabs. */
  function renderTab() {
    switch (activeTab) {
      case 'overview':
        return (
          <SuggestDevOverview
            data={data}
            info={info}
            selection={selection}
            onModeChange={suggestions.selectMode}
            onProviderChange={suggestions.selectProvider}
          />
        );
      case 'debug':
        return <SuggestDevDebug debug={data?.debug} />;
      case 'raw': {
        if (!data) return <p className="text-paper/75">Noch keine Daten.</p>;
        const json = JSON.stringify(data, null, 2);
        return (
          <div className="flex flex-col gap-3">
            <div className="flex justify-end">
              <CopyButton label="JSON kopieren" text={json} />
            </div>
            <JsonView json={json} />
          </div>
        );
      }
    }
  }

  /* Render */
  return (
    <details
      open={isOpen}
      onToggle={(event) => handleToggle(event.currentTarget.open)}
      className="group bg-ink font-mono text-[12px] text-paper"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-paper [&::-webkit-details-marker]:hidden">
        <span className="shrink-0 text-[13px]">
          <span aria-hidden="true" className="mr-2 inline-block group-open:rotate-90">
            ▸
          </span>
          Entwickleransicht
        </span>
        <span
          className={`truncate ${state.status === 'error' ? 'text-error-line' : 'text-paper/65'}`}
        >
          {summary}
        </span>
      </summary>

      <div
        role="tablist"
        aria-label="Entwickleransicht"
        onKeyDown={handleTabKeyDown}
        className="flex gap-1 border-t border-paper/15 px-5 py-2"
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            id={`${id}-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls={`${id}-panel`}
            tabIndex={activeTab === tab ? 0 : -1}
            onClick={() => setActiveTab(tab)}
            className="cursor-pointer rounded-md px-2.5 py-1 text-paper/65 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper aria-selected:bg-paper/15 aria-selected:text-paper"
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      {/* Eigener Scrollbereich, damit die Vorschläge darüber sichtbar bleiben; `relative` wie im Modal */}
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${activeTab}`}
        tabIndex={0}
        className="relative max-h-[38dvh] overflow-y-auto overscroll-contain border-t border-paper/15 px-6 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-paper"
      >
        {renderTab()}
      </div>
    </details>
  );
}
