/**
 * Provider-Interface der KI-Vorschläge (Strategie-Muster).
 *
 * @remarks
 * Jeder Provider macht Vorschläge auf seine Weise – feste Testantwort, Berechnung
 * oder Sprachmodell –, für den Rest der App sehen alle gleich aus. Was für alle gilt,
 * liegt deshalb nicht hier: Prüfung der Treffer (`check-suggestion.ts`),
 * Tageslimit und Zeitmessung.
 *
 * Geliefert wird schrittweise über einen asynchronen Generator, damit jeder
 * Treffer sofort im Panel erscheinen kann.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { Destination } from '#shared/schemas/destination.schema';
import type {
  Assessment,
  NewSuggestion,
  SuggestMode,
  SuggestProvider,
  SuggestRequest,
  SuggestResponse,
} from '#shared/schemas/suggestion.schema';
import type { TravelPeriod } from '#shared/schemas/travel-period.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

/* Interfaces / Types */

/** Alles, was ein Provider über die Anfrage weiß. */
export interface SuggestContext {
  mode: SuggestMode;
  catalog: Destination[];
  wishlist: Wishlist[];
  /** Häufigste Typen der Wishlist. */
  topTags: string[];
  /** Reisezeitraum; `null`, wenn keiner festgelegt oder er schon vorbei ist. */
  period: TravelPeriod | null;
  wish?: string;
  /** Bereits gezeigte Ziele. */
  exclude?: SuggestRequest['exclude'];
}

/** Diagnosedaten, die nur der Provider kennt. */
export type ProviderDiagnostics = Pick<
  SuggestResponse,
  'model' | 'evidence' | 'debug' | 'research' | 'sources' | 'usage'
>;

/** Einzelnes Ergebnis; Katalogziele nur mit ID, den Datensatz ergänzt die Prüfung. */
export type ProviderEvent =
  | { type: 'existing'; destinationId: number; assessment: Assessment }
  /** `imageQuery`: Suchbegriff für das Foto. */
  | { type: 'suggestion'; suggestion: NewSuggestion; imageQuery?: string }
  | { type: 'diagnostics'; diagnostics: Partial<ProviderDiagnostics> };

/** Macht Vorschläge für eine Anfrage. */
export interface SuggestionProvider {
  readonly name: SuggestProvider;
  /**
   * Antwort hängt nicht von Wishlist und gezeigten Zielen ab; die Prüfung lässt
   * beides dann außer Acht.
   */
  readonly ignoresWishlist?: boolean;
  /** Kann der Provider gerade arbeiten, z. B. mit vorhandenem API-Schlüssel? */
  isAvailable: () => boolean;
  /**
   * Liefert Treffer und Diagnosedaten nacheinander.
   *
   * @param context - Katalog, Wishlist, Zeitraum und Wunsch
   * @param signal - Bricht die Arbeit ab („Abbrechen“ im Panel)
   */
  suggest: (context: SuggestContext, signal: AbortSignal) => AsyncIterable<ProviderEvent>;
}
