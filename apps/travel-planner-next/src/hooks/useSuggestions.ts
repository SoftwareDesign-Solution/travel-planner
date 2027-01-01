/**
 * useSuggestions – Ablauf der KI-Vorschläge im Browser.
 *
 * @remarks
 * Verbindet den Reducer (`suggestions-reducer.ts`) mit Netzwerk und `localStorage`.
 * Der Hook lebt in {@link SuggestionsButton} im Header und nicht im Panel: So bleibt
 * alles erhalten, wenn das Panel schließt oder die Seite wechselt – bis zum
 * Neuladen oder Abmelden.
 *
 * Abbrechen läuft über einen `AbortController` je Anfrage; der Server beendet
 * daraufhin auch seine Arbeit. `useRef` hält, was keine neue Darstellung auslöst: die
 * laufende und die letzte Anfrage sowie die schon gezeigten Ziele.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use client';

/* Imports */
import { useEffect, useReducer, useRef, useState } from 'react';

import type {
  SuggestInfo,
  SuggestMode,
  SuggestProvider,
  SuggestRequestInput,
  SuggestResponse,
} from '@/schemas/suggestion.schema';

import {
  MAX_EXCLUDES,
  suggestErrorSchema,
  suggestInfoSchema,
  suggestModeSchema,
  suggestProviderSchema,
} from '@/schemas/suggestion.schema';
import { readStorage, writeStorage } from '@/utils/local-storage';
import { readEvents } from '@/utils/ndjson';
import {
  getSuggestionKey,
  isExistingHit,
  type SuggestionItem,
} from '@/utils/suggestion-item';

import {
  INITIAL_SUGGEST_STATE,
  resolveClientSelection,
  suggestionsReducer,
  type SuggestSelection,
} from './suggestions-reducer';

/* Constants */
const API_URL = '/api/suggestions';

/** Schlüssel im `localStorage` für die gewählte Datenquelle und den Provider. */
const MODE_STORAGE_KEY = 'travel-planner:suggest-mode';
const PROVIDER_STORAGE_KEY = 'travel-planner:suggest-provider';

/** So lange darf eine Anfrage dauern; die Websuche eines Modells braucht Zeit. */
const TIMEOUT_MS = 120_000;

/** Meldung, wenn der Server nicht oder unverständlich antwortet. */
const FAILED_MESSAGE =
  'Die Vorschläge konnten gerade nicht geladen werden. Deine Wishlist ist davon nicht betroffen.';

/* Interfaces / Types */

/** Bereits gezeigte Ziele für „Neue Vorschläge“. */
interface ShownDestinations {
  destinationIds: number[];
  titles: string[];
}

/** Was bei der letzten Anfrage galt; die Ergebnisse gehören dazu, auch wenn sich danach etwas ändert. */
export type RequestSnapshot = Pick<SuggestInfo, 'period' | 'topTags'>;

/* Functions */

/** Liest die gemerkte Auswahl; ungültige Werte zählen als keine. */
function readStoredSelection(): SuggestSelection {
  return {
    provider: suggestProviderSchema.safeParse(readStorage(PROVIDER_STORAGE_KEY)).data,
    mode: suggestModeSchema.safeParse(readStorage(MODE_STORAGE_KEY)).data,
  };
}

/** Ist das Tageslimit für den Provider erreicht? Es gilt nur für das Sprachmodell. */
function isLimitReached(info: SuggestInfo, selection: SuggestSelection): boolean {
  return resolveClientSelection(info, selection).provider === 'llm' && info.remainingToday === 0;
}

/** Ergänzt gezeigte Ziele; behalten werden die letzten, weil die Anfrage begrenzt ist. */
function addShown(shown: ShownDestinations, response: SuggestResponse): ShownDestinations {
  return {
    destinationIds: [
      ...shown.destinationIds,
      ...response.existing.map((hit) => hit.destination.id),
    ].slice(-MAX_EXCLUDES),
    titles: [...shown.titles, ...response.suggestions.map(({ title }) => title)].slice(
      -MAX_EXCLUDES,
    ),
  };
}

/* Hook */

/**
 * Zustand und Aktionen des Seitenpanels.
 *
 * @returns Zustand, Eingaben und Funktionen für die Buttons des Panels
 */
export function useSuggestions() {
  /* State */
  const [state, dispatch] = useReducer(suggestionsReducer, INITIAL_SUGGEST_STATE);
  const [info, setInfo] = useState<SuggestInfo | null>(null);
  const [selection, setSelection] = useState<SuggestSelection>({});
  const [wish, setWish] = useState('');
  const [snapshot, setSnapshot] = useState<RequestSnapshot | null>(null);
  /** Ausgeblendete Karten der aktuellen Ergebnisse. */
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  /** Neue Ziele, die über das Formular gespeichert wurden. */
  const [savedKeys, setSavedKeys] = useState<string[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef<SuggestRequestInput | null>(null);
  const shownRef = useRef<ShownDestinations>({ destinationIds: [], titles: [] });

  /* Derived Values */
  const resolved = info && resolveClientSelection(info, selection);

  /* Effects */
  // Beim Abmelden verschwindet der Header mit dem Hook: laufende Anfrage beenden
  useEffect(() => () => abortControllerRef.current?.abort(), []);

  /* Functions / Event Handlers */

  /** Lädt Provider, Restlimit, Zeitraum und Typen; bei jedem Öffnen, weil sie sich ändern. */
  async function loadInfo() {
    // Beim ersten Öffnen die gemerkte Auswahl übernehmen, danach gilt die aktuelle
    const storedSelection = info ? selection : readStoredSelection();
    setSelection(storedSelection);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const nextInfo = suggestInfoSchema.parse(await response.json());
      setInfo(nextInfo);
      dispatch({ type: 'limitChecked', isReached: isLimitReached(nextInfo, storedSelection) });
    } catch (error) {
      console.error(error);
      // Ohne Angaben lässt sich nichts anfragen; alte Angaben genügen notfalls
      if (!info) dispatch({ type: 'failed', message: FAILED_MESSAGE });
    }
  }

  /** Schickt eine Anfrage und übernimmt die Ereignisse, sobald sie kommen. */
  async function run(request: SuggestRequestInput) {
    abortControllerRef.current?.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    lastRequestRef.current = request;
    if (info) setSnapshot({ period: info.period, topTags: info.topTags });
    setHiddenKeys([]);
    dispatch({ type: 'submitted' });

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: AbortSignal.any([abortController.signal, AbortSignal.timeout(TIMEOUT_MS)]),
      });

      if (!response.ok || !response.body) {
        const error = suggestErrorSchema.parse(await response.json());
        if (abortController.signal.aborted) return;
        if (error.code === 'LIMIT') dispatch({ type: 'limitReached' });
        else dispatch({ type: 'failed', message: error.message, debug: error.diagnostics });
        return;
      }

      let isComplete = false;
      for await (const event of readEvents(response.body)) {
        if (abortController.signal.aborted) return;
        if (event.type === 'done') {
          shownRef.current = addShown(shownRef.current, event.response);
          const { remainingToday } = event.response;
          setInfo((current) => current && { ...current, remainingToday });
        }
        isComplete = event.type === 'done' || event.type === 'error';
        dispatch({ type: 'received', event });
      }
      if (!isComplete) throw new Error('Verbindung vorzeitig beendet');
    } catch (error) {
      // Selbst abgebrochen: Der Zustand ist schon wieder „start“
      if (abortController.signal.aborted) return;
      console.error(error);
      dispatch({ type: 'failed', message: FAILED_MESSAGE });
    }
  }

  /** „Vorschläge holen“: neue Suche, gezeigte Ziele dürfen wieder vorkommen. */
  function submit() {
    if (!resolved) return;
    shownRef.current = { destinationIds: [], titles: [] };
    void run({ ...resolved, wish });
  }

  /** „Neue Vorschläge“: gleiche Eingaben, aber ohne die schon gezeigten Ziele. */
  function refresh() {
    if (!resolved) return;
    void run({ ...resolved, wish, exclude: shownRef.current });
  }

  /** „Erneut versuchen“: dieselbe Anfrage noch einmal. */
  function retry() {
    if (lastRequestRef.current) {
      void run(lastRequestRef.current);
      return;
    }
    // Schon das Laden der Angaben war gescheitert
    dispatch({ type: 'reset' });
    void loadInfo();
  }

  /** „Abbrechen“ und „Anpassen“: zurück zum Start, die Eingaben bleiben. */
  function reset() {
    abortControllerRef.current?.abort();
    dispatch({ type: 'reset' });
  }

  /** „Ausblenden“: nimmt die Karte weg; die Antwort selbst bleibt vollständig. */
  function hide(item: SuggestionItem) {
    setHiddenKeys((keys) => [...keys, getSuggestionKey(item)]);
  }

  /** Merkt, dass ein Vorschlag gerade in die Wishlist übernommen wurde. */
  function markAsAdded(item: SuggestionItem) {
    if (!isExistingHit(item)) {
      // Titel und Land können im Formular geändert worden sein, daher über den Schlüssel
      setSavedKeys((keys) => [...keys, getSuggestionKey(item)]);
      return;
    }
    const { id, title, country } = item.destination;
    setInfo(
      (current) =>
        current && {
          ...current,
          wishlist: [...current.wishlist, { title, country, destinationId: id }],
        },
    );
  }

  /** Steht der Vorschlag schon in der Wishlist? */
  function isAdded(item: SuggestionItem): boolean {
    if (!isExistingHit(item)) return savedKeys.includes(getSuggestionKey(item));
    const { id } = item.destination;
    return info?.wishlist.some((entry) => entry.destinationId === id) ?? false;
  }

  const isHidden = (item: SuggestionItem) => hiddenKeys.includes(getSuggestionKey(item));

  /** Datenquelle für die nächste Anfrage. */
  function selectMode(mode: SuggestMode) {
    writeStorage(MODE_STORAGE_KEY, mode);
    setSelection((current) => ({ ...current, mode }));
  }

  /** Provider für die nächste Anfrage; `mock` und `rules` gehen auch nach dem Tageslimit. */
  function selectProvider(provider: SuggestProvider) {
    writeStorage(PROVIDER_STORAGE_KEY, provider);
    const nextSelection = { ...selection, provider };
    setSelection(nextSelection);
    if (info) dispatch({ type: 'limitChecked', isReached: isLimitReached(info, nextSelection) });
  }

  return {
    state,
    info,
    /** Provider und Datenquelle der nächsten Anfrage; `null`, bis die Angaben geladen sind. */
    selection: resolved,
    wish,
    /** Zeitraum und Typen, die bei der letzten Anfrage galten. */
    snapshot,
    loadInfo,
    submit,
    refresh,
    retry,
    reset,
    setWish,
    selectMode,
    selectProvider,
    hide,
    isHidden,
    markAsAdded,
    isAdded,
  };
}

/** Rückgabe von {@link useSuggestions}, z. B. für die Props des Panels. */
export type Suggestions = ReturnType<typeof useSuggestions>;
