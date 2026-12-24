/**
 * Provider `rules` – Vorschläge aus dem Katalog durch Berechnung, ganz ohne KI.
 *
 * @remarks
 * Punkte je Ziel:
 * - Ø Reisezeit-Bewertung (1 bis 5) der Monate im Reisezeitraum,
 * - 1,5 Punkte je Typ, der zu den häufigsten der Wishlist gehört,
 * - 1 Punkt, wenn ein Wishlist-Ziel das Ziel als ähnlich führt (nur einmal).
 *
 * Bei Gleichstand gewinnt die bessere Reisezeit, danach die kleinere ID. Ohne
 * Reisezeitraum bekommen alle Ziele die mittlere Bewertung 3; dann entscheiden
 * Typen und Ähnlichkeit, und die Schwellen bleiben sinnvoll. Der Freitext-Wunsch
 * wird nicht ausgewertet – dafür braucht es ein Sprachmodell.
 *
 * Der ganze Rechenweg geht als Diagnose mit und erscheint in der
 * Entwickleransicht im Tab „Berechnung“.
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';

import { type Assessment, MAX_HITS, type RulesRow } from '@/schemas/suggestion.schema';
import {
  countPeriodDays,
  formatMonths,
  getPeriodMonths,
  MONTH_LABELS,
} from '@/utils/travel-period';

import type { SuggestContext, SuggestionProvider } from '../provider';

import { collectBlocked, isBlocked } from '../check-suggestion';

/* Constants */

/** Punktzahl, ab der ein Ziel „sehr gut“ bzw. „gut“ passt; darunter „mit Abstrichen“. */
export const RULES_THRESHOLDS = { veryGood: 7, good: 5.5 };

const POINTS_PER_TAG = 1.5;
const POINTS_FOR_SIMILAR = 1;

/** Bewertung für alle Ziele, wenn kein Reisezeitraum festgelegt ist. */
const NEUTRAL_SEASON = 3;

/** Grenzen der Reisezeit-Bewertung für Chips, Warnungen und Begründung. */
const SEASON_BEST = 4.5;
const SEASON_GOOD = 3.5;
const SEASON_POOR = 2.5;

/* Interfaces / Types */

/** Bewertung eines Ziels, bevor die besten ausgewählt sind. */
interface Score {
  destination: Destination;
  season: number;
  /** Typen, die auch in der Wishlist häufig sind. */
  sharedTags: string[];
  similarTo: string | null;
  total: number;
}

/* Functions */

/** Kürzt einen Text auf die im Schema erlaubte Länge, z. B. bei langen Titeln eigener Ziele. */
function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

/** Bewertet ein Reiseziel. */
function scoreDestination(
  destination: Destination,
  { wishlist, topTags }: SuggestContext,
  months: number[],
): Score {
  const ratings = months.map((month) => destination.details.monthlyRatings[month]);
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
  // Auf zwei Stellen runden, damit die angezeigten Werte die Summe wirklich ergeben
  const season = ratings.length > 0 ? Math.round(average * 100) / 100 : NEUTRAL_SEASON;

  const sharedTags = topTags.filter((tag) => destination.tags.includes(tag));
  const similarTo =
    wishlist.find((entry) => entry.details?.similarDestinationIds.includes(destination.id))
      ?.title ?? null;

  const total =
    season + sharedTags.length * POINTS_PER_TAG + (similarTo === null ? 0 : POINTS_FOR_SIMILAR);
  return { destination, season, sharedTags, similarTo, total };
}

/** Einstufung über die Schwellen. */
function getFit(total: number): Assessment['fit'] {
  if (total >= RULES_THRESHOLDS.veryGood) return 'sehr gut';
  return total >= RULES_THRESHOLDS.good ? 'gut' : 'mit Abstrichen';
}

/** Einschätzung mit Chips, Warnungen und Begründung aus Textbausteinen. */
function assess(score: Score, { period }: SuggestContext, months: number[]): Assessment {
  const { destination, season, sharedTags, similarTo, total } = score;
  const matches: string[] = [];
  const warnings: string[] = [];
  const reasons: string[] = [];

  if (period) {
    const monthLabel = formatMonths(months);
    if (season >= SEASON_GOOD) {
      const quality = season >= SEASON_BEST ? 'beste' : 'gute';
      matches.push(`${monthLabel}: ${quality} Reisezeit`);
      reasons.push(`${monthLabel} ist dort ${quality} Reisezeit.`);
    } else if (season < SEASON_POOR) {
      warnings.push(`${monthLabel}: schlechte Reisezeit`);
      reasons.push(`${monthLabel} ist dort keine gute Reisezeit.`);
    }
    if (destination.duration > countPeriodDays(period)) {
      warnings.push(`${destination.duration} Tage – länger als dein Zeitraum`);
    }
  }
  if (similarTo !== null) {
    matches.push(truncate(`ähnlich wie ${similarTo}`, 40));
    reasons.push(`Ähnlich wie ${truncate(similarTo, 80)} aus deiner Wishlist.`);
  }
  if (sharedTags.length > 0) {
    matches.push(...sharedTags.map((tag) => truncate(tag, 40)));
    reasons.push(`Passt mit ${sharedTags.join(' und ')} zu deinen häufigsten Typen.`);
  }
  if (reasons.length === 0) reasons.push('Noch nicht in deiner Wishlist, sonst ohne Besonderheit.');

  return {
    fit: getFit(total),
    matches: matches.slice(0, 3),
    warnings,
    reason: truncate(reasons.join(' '), 280),
  };
}

/** Formel mit den Werten dieser Anfrage, für die Entwickleransicht. */
function describeFormula({ topTags }: SuggestContext, months: number[]): string {
  const season =
    months.length > 0
      ? `Ø Reisezeit (${months.map((month) => MONTH_LABELS[month]).join(', ')})`
      : `${NEUTRAL_SEASON} (kein Reisezeitraum)`;
  const tags = topTags.length > 0 ? topTags.join(', ') : 'keine';
  return `Punkte = ${season} + 1,5 × Tag-Treffer (${tags}) + 1, wenn ein Wishlist-Ziel es als ähnlich führt`;
}

/** Ergebnisspalte im Rechenweg: Einstufung, schlechte Reisezeit oder Platz. */
function getNote(score: Score, index: number): string {
  if (index < MAX_HITS) return getFit(score.total);
  return score.season < SEASON_POOR ? '! Reisezeit' : `Platz ${index + 1}`;
}

/* Provider */
export const rulesProvider: SuggestionProvider = {
  name: 'rules',
  isAvailable: () => true,

  async *suggest(context) {
    const months = context.period ? getPeriodMonths(context.period) : [];
    const blocked = collectBlocked(context);

    const ranking = context.catalog
      .filter((destination) => !isBlocked(destination, blocked))
      .map((destination) => scoreDestination(destination, context, months))
      .sort(
        (a, b) => b.total - a.total || b.season - a.season || a.destination.id - b.destination.id,
      );

    const rows = ranking.map(
      (score, index): RulesRow => ({
        destinationId: score.destination.id,
        title: score.destination.title,
        season: score.season,
        tags: score.sharedTags.length * POINTS_PER_TAG,
        similarTo: score.similarTo,
        total: score.total,
        picked: index < MAX_HITS,
        note: getNote(score, index),
      }),
    );
    const excluded = context.catalog
      .filter((destination) => isBlocked(destination, blocked))
      .map(({ title }) => title);

    yield {
      type: 'diagnostics',
      diagnostics: {
        evidence: 'rules',
        debug: {
          kind: 'rules',
          formula: describeFormula(context, months),
          thresholds: RULES_THRESHOLDS,
          rows,
          excluded,
        },
      },
    };
    for (const score of ranking.slice(0, MAX_HITS)) {
      yield {
        type: 'existing',
        destinationId: score.destination.id,
        assessment: assess(score, context, months),
      };
    }
  },
};
