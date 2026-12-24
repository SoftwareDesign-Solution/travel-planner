/**
 * Vorschlags-Schema – Anfrage und Antwort der KI-Vorschläge (Phase 11a).
 *
 * @remarks
 * Vertrag zwischen Browser und `POST /api/suggestions`, in Next.js und Nuxt
 * identisch. Die Treffer kommen aus zwei Töpfen:
 * - {@link existingHitSchema}: Reiseziel aus dem Katalog, vollständiger Datensatz.
 * - {@link newSuggestionSchema}: neues Ziel der KI. Unbekannte Werte sind
 *   ausdrücklich `null` statt geraten; ID, Slug und Bild gibt es nicht. Gespeichert
 *   wird es erst nach Prüfung im Wishlist-Formular.
 *
 * Beide tragen dieselbe Einschätzung ({@link assessmentSchema}). Die übrigen
 * Felder der Antwort sind Diagnosedaten für die Entwickleransicht; der
 * API-Schlüssel gehört nie dazu.
 */

/* Imports */
import { z } from 'zod';

import {
  destinationDetailsSchema,
  destinationSchema,
  highlightSchema,
  seasonSchema,
} from './destination.schema';

/* Constants */

/** Woher die Vorschläge kommen: Katalog, neue Ziele oder beides. */
export const SUGGEST_MODES = ['database', 'external', 'hybrid'] as const;

/** Wer die Vorschläge macht: feste Testantwort, Berechnung oder Sprachmodell. */
export const SUGGEST_PROVIDERS = ['mock', 'rules', 'llm'] as const;

/** Höchstlänge des Wunschtexts. */
export const WISH_MAX_LENGTH = 300;

/** Höchstanzahl an Treffern je Topf. */
export const MAX_HITS = 3;

/** Anfragen an das Sprachmodell pro Person und Tag; `mock` und `rules` zählen nicht. */
export const DAILY_REQUEST_LIMIT = 5;

/** Höchstanzahl bereits gezeigter Ziele, die eine Anfrage ausschließen kann. */
export const MAX_EXCLUDES = 30;

/* Schemas */

export const suggestModeSchema = z.enum(SUGGEST_MODES);
export const suggestProviderSchema = z.enum(SUGGEST_PROVIDERS);

/**
 * Anfrage aus dem Seitenpanel.
 *
 * @remarks
 * Wishlist und Reisezeitraum fehlen hier absichtlich: Der Server liest sie selbst
 * für den angemeldeten Benutzer. Ohne `mode` und `provider` wählt er den Standard.
 */
export const suggestRequestSchema = z.object({
  /** Freitext, z. B. „Gern warm, ein langer Flug ist okay.“; leer zählt als nicht angegeben. */
  wish: z
    .string()
    .trim()
    .max(WISH_MAX_LENGTH, `Der Wunsch darf höchstens ${WISH_MAX_LENGTH} Zeichen lang sein.`)
    .transform((value) => value || undefined)
    .optional(),
  mode: suggestModeSchema.optional(),
  /** Auswahl aus der Entwickleransicht. */
  provider: suggestProviderSchema.optional(),
  /** Bereits gezeigte Ziele („Neue Vorschläge“). */
  exclude: z
    .object({
      destinationIds: z.array(z.int().positive()).max(MAX_EXCLUDES),
      titles: z.array(z.string().max(80)).max(MAX_EXCLUDES),
    })
    .partial()
    .optional(),
});

/** Einschätzung, wie gut ein Ziel zu Wishlist, Zeitraum und Wunsch passt. */
export const assessmentSchema = z.object({
  fit: z.enum(['sehr gut', 'gut', 'mit Abstrichen']),
  /** Was passt, z. B. „ähnlich wie Lissabon“. */
  matches: z.array(z.string().max(40)).max(3),
  /** Was nicht passt, z. B. „Dez/Jan: schlechte Reisezeit“. */
  warnings: z.array(z.string().max(60)).max(2),
  /** Kurze Begründung. */
  reason: z.string().max(280),
});

/** Treffer aus dem Katalog. */
export const existingHitSchema = assessmentSchema.extend({ destination: destinationSchema });

/** Neues Ziel, das es im Katalog nicht gibt; Angaben sind Schätzungen. */
export const newSuggestionSchema = assessmentSchema.extend({
  title: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(60),
  description: z.string().trim().min(1).max(300),
  season: seasonSchema.nullable(),
  tags: z.array(z.string().trim().min(1).max(30)).max(4),
  /** Geschätzter Startpreis in Euro. */
  price: z.int().positive().nullable(),
  /** Reisedauer in Tagen; bei einer Spanne die Mindestdauer. */
  duration: z.int().positive().nullable(),
  durationMax: z.int().positive().nullable(),
  details: z.object({
    flightTime: z.string().nullable(),
    language: z.string().nullable(),
    monthlyRatings: destinationDetailsSchema.shape.monthlyRatings.nullable(),
    priceDescription: z.string().nullable(),
    costs: destinationDetailsSchema.shape.costs,
    coordinates: destinationDetailsSchema.shape.coordinates.nullable(),
    highlights: z.array(highlightSchema.omit({ imageUrl: true })),
  }),
});

/** Quelle der Websuche; gilt für die ganze Recherche, nicht für ein einzelnes Ziel. */
export const sourceSchema = z.object({
  title: z.string(),
  // Nur Webadressen: Die Quellen werden als Links angezeigt (kein `javascript:`)
  url: z.url({ protocol: /^https?$/ }),
});

/** Verbrauch eines Modellaufrufs; manche Anbieter melden nicht alle Werte. */
export const usageSchema = z.object({
  /** Schritt, z. B. „Katalogsuche“. */
  label: z.string(),
  inputTokens: z.int().nonnegative().nullable(),
  outputTokens: z.int().nonnegative().nullable(),
});

/** Rechenweg eines Ziels beim Provider `rules`. */
export const rulesRowSchema = z.object({
  destinationId: z.int().positive(),
  title: z.string(),
  /** Durchschnittliche Reisezeit-Bewertung der Monate im Zeitraum. */
  season: z.number(),
  /** Punkte für gemeinsame Typen. */
  tags: z.number(),
  /** Wishlist-Ziel, das dieses Ziel als ähnlich führt. */
  similarTo: z.string().nullable(),
  total: z.number(),
  picked: z.boolean(),
  note: z.string().nullable(),
});

/** Inhalt des Tabs „Prompt“ bzw. „Berechnung“, je nach Provider. */
export const suggestDebugSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('prompt'),
    model: z.string(),
    maxTokens: z.int(),
    /** Name des Schemas für die strukturierte Ausgabe. */
    schema: z.string(),
    system: z.string(),
    user: z.string(),
    /** Katalog-Auszug nur als Umfang, nicht im Wortlaut. */
    catalogCount: z.int().nonnegative(),
    catalogExcerptTokens: z.int().nonnegative(),
    inputTokensEstimate: z.int().nonnegative(),
  }),
  z.object({
    kind: z.literal('rules'),
    formula: z.string(),
    /** Punktzahl, ab der ein Ziel „sehr gut“ bzw. „gut“ passt. */
    thresholds: z.object({ veryGood: z.number(), good: z.number() }),
    rows: z.array(rulesRowSchema),
    /** Titel der ausgeschlossenen Ziele. */
    excluded: z.array(z.string()),
  }),
  z.object({ kind: z.literal('mock') }),
]);

/** Vollständige Antwort. */
export const suggestResponseSchema = z.object({
  provider: suggestProviderSchema,
  /** Modellname, nur bei `llm`. */
  model: z.string().nullable(),
  mode: suggestModeSchema,
  existing: z.array(existingHitSchema).max(MAX_HITS),
  suggestions: z.array(newSuggestionSchema).max(MAX_HITS),
  sources: z.array(sourceSchema),
  usage: z.array(usageSchema),
  durationMs: z.number().nonnegative(),
  /** Text der Web-Recherche, falls es eine gab. */
  research: z.string().nullable(),
  /** Worauf die Antwort beruht. */
  evidence: z.enum(['mock', 'rules', 'llm', 'llm+web']),
  debug: suggestDebugSchema,
  /** Verbleibende Anfragen an das Sprachmodell für heute. */
  remainingToday: z.int().nonnegative(),
});

/* Types */

export type SuggestMode = z.infer<typeof suggestModeSchema>;
export type SuggestProvider = z.infer<typeof suggestProviderSchema>;
/** Anfrage, wie der Browser sie schickt. */
export type SuggestRequestInput = z.input<typeof suggestRequestSchema>;
/** Geprüfte Anfrage auf dem Server. */
export type SuggestRequest = z.infer<typeof suggestRequestSchema>;
export type Assessment = z.infer<typeof assessmentSchema>;
export type ExistingHit = z.infer<typeof existingHitSchema>;
export type NewSuggestion = z.infer<typeof newSuggestionSchema>;
export type SuggestSource = z.infer<typeof sourceSchema>;
export type SuggestUsage = z.infer<typeof usageSchema>;
export type RulesRow = z.infer<typeof rulesRowSchema>;
export type SuggestDebug = z.infer<typeof suggestDebugSchema>;
export type SuggestResponse = z.infer<typeof suggestResponseSchema>;
