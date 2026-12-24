/**
 * Führt eine Anfrage aus: Provider starten, Treffer prüfen, Ereignisse liefern.
 *
 * @remarks
 * Verbindet die Teile, die für alle Provider gleich sind. Jeder Treffer läuft durch
 * `check-suggestion.ts` und geht sofort weiter; am Ende steht mit `done` die
 * vollständige Antwort samt Dauer.
 *
 * Fehler werden nicht geworfen, sondern kommen als Ereignis `error` mit den bis
 * dahin bekannten Diagnosedaten. Der Text ist für Benutzer gedacht; die Ursache
 * steht nur im Server-Log, weil Meldungen von Anbietern Interna enthalten können.
 * Bricht der Benutzer ab, endet der Generator einfach.
 */

/* Imports */
import type {
  ExistingHit,
  NewSuggestion,
  SuggestDiagnostics,
  SuggestEvent,
} from '#shared/schemas/suggestion.schema';

import type { SuggestContext, SuggestionProvider } from './providers/types';

import { createSuggestionChecker } from './check-suggestion';

/* Constants */

/** Meldung bei Fehlern des Providers (Text aus dem Mockup). */
export const PROVIDER_FAILED_MESSAGE =
  'Die Vorschläge konnten gerade nicht geladen werden. Deine Wishlist ist davon nicht betroffen.';

/* Interfaces / Types */
export interface RunSuggestionsOptions {
  /** Verbleibende Anfragen für heute, diese schon abgezogen. */
  remainingToday: number;
  /** Bricht die Anfrage ab. */
  signal: AbortSignal;
}

/* Functions */

/**
 * Führt eine Anfrage aus.
 *
 * @param provider - Gewählter Provider
 * @param context - Katalog, Wishlist, Zeitraum und Wunsch
 * @param options - Restlimit und Abbruchsignal
 * @returns Ereignisse in der Reihenfolge, in der sie an den Browser gehen
 */
export async function* runSuggestions(
  provider: SuggestionProvider,
  context: SuggestContext,
  { remainingToday, signal }: RunSuggestionsOptions,
): AsyncGenerator<SuggestEvent, void, undefined> {
  const startedAt = performance.now();
  const getDuration = () => Math.round(performance.now() - startedAt);

  const checker = createSuggestionChecker({
    mode: context.mode,
    catalog: context.catalog,
    // Feste Testantwort: Wishlist und gezeigte Ziele spielen keine Rolle
    wishlist: provider.ignoresWishlist ? [] : context.wishlist,
    exclude: provider.ignoresWishlist ? undefined : context.exclude,
  });

  const existing: ExistingHit[] = [];
  const suggestions: NewSuggestion[] = [];
  let diagnostics: SuggestDiagnostics = {
    provider: provider.name,
    mode: context.mode,
    model: null,
    sources: [],
    usage: [],
    research: null,
    remainingToday,
  };

  try {
    // Schon vor dem ersten Treffer zeigen, wer gerade arbeitet
    yield { type: 'diagnostics', diagnostics };

    for await (const event of provider.suggest(context, signal)) {
      if (signal.aborted) return;

      if (event.type === 'diagnostics') {
        diagnostics = { ...diagnostics, ...event.diagnostics };
        yield { type: 'diagnostics', diagnostics };
        continue;
      }

      const checked =
        event.type === 'existing'
          ? toExisting(checker.checkExisting(event.destinationId, event.assessment))
          : checker.checkSuggestion(event.suggestion);
      if (!checked) continue;

      if (checked.type === 'existing') existing.push(checked.hit);
      else suggestions.push(checked.suggestion);
      yield checked;
    }

    const { evidence, debug } = diagnostics;
    if (!evidence || !debug) throw new Error(`Provider „${provider.name}“ ohne Diagnosedaten`);
    yield {
      type: 'done',
      response: {
        provider: provider.name,
        mode: context.mode,
        model: diagnostics.model ?? null,
        existing,
        suggestions,
        sources: diagnostics.sources ?? [],
        usage: diagnostics.usage ?? [],
        research: diagnostics.research ?? null,
        evidence,
        debug,
        durationMs: getDuration(),
        remainingToday,
      },
    };
  } catch (error) {
    if (signal.aborted) return;
    console.error('KI-Vorschläge:', error instanceof Error ? error.message : 'unbekannter Fehler');
    yield {
      type: 'error',
      message: PROVIDER_FAILED_MESSAGE,
      diagnostics: { ...diagnostics, durationMs: getDuration() },
    };
  }
}

/** Verpackt einen geprüften Katalogtreffer wie {@link SuggestEvent}. */
function toExisting(hit: ExistingHit | null) {
  return hit && { type: 'existing' as const, hit };
}
