/**
 * useSuggestions – Ablauf der KI-Vorschläge im Browser.
 *
 * @remarks
 * Verbindet die Übergänge (`suggestions-reducer.ts`) mit Netzwerk und `localStorage`.
 * Das Composable läuft in {@link SuggestionsButton} im Header und nicht im Panel: So
 * bleibt alles erhalten, wenn das Panel schließt oder die Seite wechselt – bis zum
 * Neuladen oder Abmelden.
 *
 * Abbrechen läuft über einen `AbortController` je Anfrage; der Server beendet
 * daraufhin auch seine Arbeit. Normale Variablen statt `ref` halten, was nichts in der
 * Ansicht ändert: die laufende und die letzte Anfrage sowie die schon gezeigten Ziele.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type {
  SuggestInfo,
  SuggestMode,
  SuggestProvider,
  SuggestRequestInput,
  SuggestResponse,
} from '#shared/schemas/suggestion.schema';
import type { SuggestionItem } from '~/utils/suggestion-item';
import type { SuggestAction, SuggestSelection, SuggestState } from '~/utils/suggestions-reducer';

import {
  MAX_EXCLUDES,
  suggestErrorSchema,
  suggestInfoSchema,
  suggestModeSchema,
  suggestProviderSchema,
} from '#shared/schemas/suggestion.schema';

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

/** Rückgabe von {@link useSuggestions}, z. B. für die Props des Panels. */
export type Suggestions = ReturnType<typeof useSuggestions>;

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

/* Composable */

/**
 * Zustand und Aktionen des Seitenpanels.
 *
 * @returns Zustand, Eingaben und Funktionen für die Buttons des Panels
 */
export function useSuggestions() {
  /* State */
  // `shallowRef`: Zustände werden immer ganz ersetzt, nie im Inneren geändert
  const state = shallowRef<SuggestState>(INITIAL_SUGGEST_STATE);
  const info = shallowRef<SuggestInfo | null>(null);
  const selection = ref<SuggestSelection>({});
  const wish = ref('');
  const snapshot = shallowRef<RequestSnapshot | null>(null);

  /** Ausgeblendete Karten der aktuellen Ergebnisse. */
  const hiddenKeys = ref<string[]>([]);
  /** Neue Ziele, die über das Formular gespeichert wurden. */
  const savedKeys = ref<string[]>([]);

  let abortController: AbortController | null = null;
  let lastRequest: SuggestRequestInput | null = null;
  let shown: ShownDestinations = { destinationIds: [], titles: [] };

  /* Computed Properties */
  const resolvedSelection = computed(
    () => info.value && resolveClientSelection(info.value, selection.value),
  );

  /* Lifecycle Hooks */
  // Beim Abmelden wird der Button neu erzeugt: laufende Anfrage beenden
  onScopeDispose(() => abortController?.abort());

  /* Functions */

  /** Wendet eine Aktion an (Next.js: `dispatch` aus `useReducer`). */
  function dispatch(action: SuggestAction) {
    state.value = suggestionsReducer(state.value, action);
  }

  /** Lädt Provider, Restlimit, Zeitraum und Typen; bei jedem Öffnen, weil sie sich ändern. */
  async function loadInfo() {
    // Beim ersten Öffnen die gemerkte Auswahl übernehmen, danach gilt die aktuelle
    if (!info.value) selection.value = readStoredSelection();
    try {
      const nextInfo = suggestInfoSchema.parse(await $fetch<unknown>(API_URL));
      info.value = nextInfo;
      dispatch({ type: 'limitChecked', isReached: isLimitReached(nextInfo, selection.value) });
    } catch (error) {
      console.error(error);
      // Ohne Angaben lässt sich nichts anfragen; alte Angaben genügen notfalls
      if (!info.value) dispatch({ type: 'failed', message: FAILED_MESSAGE });
    }
  }

  /** Schickt eine Anfrage und übernimmt die Ereignisse, sobald sie kommen. */
  async function run(request: SuggestRequestInput) {
    abortController?.abort();
    // Eigene Konstante: Die Variable gehört nach „Neue Vorschläge“ schon der nächsten Anfrage
    const controller = new AbortController();
    abortController = controller;
    lastRequest = request;
    if (info.value) snapshot.value = { period: info.value.period, topTags: info.value.topTags };
    hiddenKeys.value = [];
    dispatch({ type: 'submitted' });

    try {
      // `fetch` statt `$fetch`: `$fetch` wartet auf die ganze Antwort, hier zählt jede Zeile
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(TIMEOUT_MS)]),
      });

      if (!response.ok || !response.body) {
        const error = suggestErrorSchema.parse(await response.json());
        if (controller.signal.aborted) return;
        if (error.code === 'LIMIT') dispatch({ type: 'limitReached' });
        else dispatch({ type: 'failed', message: error.message, debug: error.diagnostics });
        return;
      }

      let isComplete = false;
      for await (const event of readEvents(response.body)) {
        if (controller.signal.aborted) return;
        if (event.type === 'done') {
          shown = addShown(shown, event.response);
          const { remainingToday } = event.response;
          if (info.value) info.value = { ...info.value, remainingToday };
        }
        isComplete = event.type === 'done' || event.type === 'error';
        dispatch({ type: 'received', event });
      }
      if (!isComplete) throw new Error('Verbindung vorzeitig beendet');
    } catch (error) {
      // Selbst abgebrochen: Der Zustand ist schon wieder „start“
      if (controller.signal.aborted) return;
      console.error(error);
      dispatch({ type: 'failed', message: FAILED_MESSAGE });
    }
  }

  /** „Vorschläge holen“: neue Suche, gezeigte Ziele dürfen wieder vorkommen. */
  function submit() {
    if (!resolvedSelection.value) return;
    shown = { destinationIds: [], titles: [] };
    void run({ ...resolvedSelection.value, wish: wish.value });
  }

  /** „Neue Vorschläge“: gleiche Eingaben, aber ohne die schon gezeigten Ziele. */
  function refresh() {
    if (!resolvedSelection.value) return;
    void run({ ...resolvedSelection.value, wish: wish.value, exclude: shown });
  }

  /** „Erneut versuchen“: dieselbe Anfrage noch einmal. */
  function retry() {
    if (lastRequest) {
      void run(lastRequest);
      return;
    }
    // Schon das Laden der Angaben war gescheitert
    dispatch({ type: 'reset' });
    void loadInfo();
  }

  /** „Abbrechen“ und „Anpassen“: zurück zum Start, die Eingaben bleiben. */
  function reset() {
    abortController?.abort();
    dispatch({ type: 'reset' });
  }

  /** „Ausblenden“: nimmt die Karte weg; die Antwort selbst bleibt vollständig. */
  function hide(item: SuggestionItem) {
    hiddenKeys.value.push(getSuggestionKey(item));
  }

  /** Merkt, dass ein Vorschlag gerade in die Wishlist übernommen wurde. */
  function markAsAdded(item: SuggestionItem) {
    if (!isExistingHit(item)) {
      // Titel und Land können im Formular geändert worden sein, daher über den Schlüssel
      savedKeys.value.push(getSuggestionKey(item));
      return;
    }
    if (!info.value) return;
    const { id, title, country } = item.destination;
    info.value = {
      ...info.value,
      wishlist: [...info.value.wishlist, { title, country, destinationId: id }],
    };
  }

  /** Steht der Vorschlag schon in der Wishlist? */
  function isAdded(item: SuggestionItem): boolean {
    if (!isExistingHit(item)) return savedKeys.value.includes(getSuggestionKey(item));
    const { id } = item.destination;
    return info.value?.wishlist.some((entry) => entry.destinationId === id) ?? false;
  }

  /** Wurde der Vorschlag ausgeblendet? */
  function isHidden(item: SuggestionItem): boolean {
    return hiddenKeys.value.includes(getSuggestionKey(item));
  }

  /** Freitext-Wunsch für die nächste Anfrage. */
  function setWish(value: string) {
    wish.value = value;
  }

  /** Datenquelle für die nächste Anfrage. */
  function selectMode(mode: SuggestMode) {
    writeStorage(MODE_STORAGE_KEY, mode);
    selection.value = { ...selection.value, mode };
  }

  /** Provider für die nächste Anfrage; `mock` und `rules` gehen auch nach dem Tageslimit. */
  function selectProvider(provider: SuggestProvider) {
    writeStorage(PROVIDER_STORAGE_KEY, provider);
    selection.value = { ...selection.value, provider };
    if (info.value) {
      dispatch({ type: 'limitChecked', isReached: isLimitReached(info.value, selection.value) });
    }
  }

  // `reactive`: Das Objekt geht als Ganzes an das Panel, dort ohne `.value` nutzbar
  return reactive({
    state,
    info,
    /** Provider und Datenquelle der nächsten Anfrage; `null`, bis die Angaben geladen sind. */
    selection: resolvedSelection,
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
  });
}
