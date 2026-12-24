/**
 * Schemas für die strukturierte Ausgabe des Sprachmodells.
 *
 * @remarks
 * Zwei Schritte, weil Modell und App Verschiedenes brauchen:
 * 1. {@link getOutputSchema} geht als JSON-Schema an den Anbieter und legt die Form
 *    fest. Längen und Wertebereiche stehen nur in der Beschreibung: Nicht jeder
 *    Anbieter unterstützt solche Regeln, manche lehnen die Anfrage dann ab.
 * 2. {@link parseExistingItem} und {@link parseSuggestionItem} machen aus jedem
 *    Eintrag gültige Daten. Zu lange Texte werden gekürzt, unbrauchbare Angaben zu
 *    `null`; nur ohne Titel, Land oder Einschätzung fällt der Treffer weg.
 */

/* Imports */
import { z } from 'zod';

import { seasonSchema } from '@/schemas/destination.schema';
import {
  type Assessment,
  assessmentSchema,
  MAX_HITS,
  type NewSuggestion,
  newSuggestionSchema,
  type SuggestMode,
} from '@/schemas/suggestion.schema';
import { truncate } from '@/utils/truncate';

/* Constants */

/** Name des Schemas beim Anbieter und in der Entwickleransicht. */
export const OUTPUT_SCHEMA_NAME = 'SuggestResponse';

/* Schemas: Form der Ausgabe */

const assessmentOutput = z.object({
  fit: assessmentSchema.shape.fit,
  matches: z.array(z.string()).describe('Was passt: höchstens 3 Stichworte mit je 40 Zeichen'),
  warnings: z
    .array(z.string())
    .describe('Was nicht passt: höchstens 2 Hinweise mit je 60 Zeichen, sonst leer'),
  reason: z.string().describe('Begründung in der Du-Form, höchstens 280 Zeichen'),
});

const existingOutput = assessmentOutput.extend({
  destinationId: z.number().describe('id aus dem Katalog'),
});

const suggestionOutput = assessmentOutput.extend({
  title: z.string().describe('Name des Reiseziels ohne Land'),
  country: z.string().describe('Land auf Deutsch'),
  description: z.string().describe('Ein bis zwei Sätze, höchstens 300 Zeichen'),
  season: seasonSchema.nullable().describe('Beste Reisezeit'),
  tags: z.array(z.string()).describe('Höchstens 4 Typen, möglichst wie im Katalog'),
  price: z.number().nullable().describe('Startpreis pro Person in Euro, ganze Zahl'),
  duration: z.number().nullable().describe('Empfohlene (Mindest-)Dauer in Tagen'),
  durationMax: z.number().nullable().describe('Höchstdauer in Tagen, nur bei einer Spanne'),
  // Bildadressen würde das Modell erfinden, einen Suchbegriff kann es liefern
  imageQuery: z
    .string()
    .describe(
      'Suchbegriff für ein Foto bei Wikimedia Commons: Ort und bekannteste Ansicht, 2 bis 4 Wörter, z. B. „Speicherstadt Hamburg“ oder „Khao Lak beach“',
    ),
  details: z.object({
    flightTime: z.string().nullable().describe('Flugzeit ab Deutschland, z. B. „ca. 3,5 h“'),
    language: z.string().nullable().describe('Landessprache auf Deutsch'),
    monthlyRatings: z
      .array(z.number())
      .nullable()
      .describe('Reisezeit je Monat, genau 12 ganze Zahlen von 1 (schlecht) bis 5 (sehr gut)'),
    priceDescription: z.string().nullable().describe('Was im Preis enthalten ist'),
    costs: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .describe('Einzelne Kosten, z. B. „Hotel pro Nacht“ und „90 €“, sonst leer'),
    coordinates: z.object({ latitude: z.number(), longitude: z.number() }).nullable(),
    highlights: z
      .array(z.object({ title: z.string(), description: z.string() }))
      .describe('Höchstens 3 Sehenswürdigkeiten'),
  }),
});

const existingList = z
  .array(existingOutput)
  .describe(`Ziele aus dem Katalog, bestes zuerst, höchstens ${MAX_HITS}`);
const suggestionList = z
  .array(suggestionOutput)
  .describe(`Neue Ziele, bestes zuerst, höchstens ${MAX_HITS}`);

/* Schemas: geprüfte Einträge */

/** Pflichttext, der bei Überlänge gekürzt statt abgelehnt wird. */
const text = (maxLength: number) =>
  z
    .string()
    .trim()
    .min(1)
    .transform((value) => truncate(value, maxLength));

/** Liste kurzer Texte; Überzähliges fällt weg. */
const textList = (maxItems: number, maxLength: number) =>
  z
    .array(z.string())
    .catch([])
    .transform((values) =>
      values
        .map((value) => truncate(value.trim(), maxLength))
        .filter(Boolean)
        .slice(0, maxItems),
    );

const assessmentItem = {
  fit: assessmentSchema.shape.fit,
  matches: textList(3, 40),
  warnings: textList(2, 60),
  reason: text(280),
};

const existingItem = z.object({ ...assessmentItem, destinationId: z.int().positive() });

const { shape } = newSuggestionSchema;
const { shape: detailsShape } = shape.details;

const suggestionItem = newSuggestionSchema
  .extend({
    ...assessmentItem,
    description: text(300),
    season: shape.season.catch(null),
    tags: textList(4, 30),
    price: z.number().transform(Math.round).pipe(z.int().positive()).nullable().catch(null),
    duration: shape.duration.catch(null),
    durationMax: shape.durationMax.catch(null),
    // Das Foto sucht erst der Server
    imageUrl: z.null().catch(null),
    imageQuery: text(80).optional().catch(undefined),
    details: z.object({
      flightTime: text(40).nullable().catch(null),
      language: text(60).nullable().catch(null),
      monthlyRatings: detailsShape.monthlyRatings.catch(null),
      priceDescription: text(200).nullable().catch(null),
      costs: detailsShape.costs.catch([]),
      coordinates: detailsShape.coordinates.catch(null),
      highlights: detailsShape.highlights.catch([]),
    }),
  })
  .transform((item) => ({
    ...item,
    // Nur eine echte Spanne behalten, sonst stünde dort „5–5 Tage“ oder „7–4 Tage“
    durationMax:
      item.duration && item.durationMax && item.durationMax > item.duration
        ? item.durationMax
        : null,
  }));

/* Functions */

/**
 * Schema der Ausgabe; enthält nur die Listen, die zur Datenquelle gehören.
 *
 * @param mode - Datenquelle
 * @returns Zod-Schema für `Output.object`
 */
export function getOutputSchema(mode: SuggestMode) {
  return z.object({
    ...(mode !== 'external' && { existing: existingList }),
    ...(mode !== 'database' && { suggestions: suggestionList }),
  });
}

/**
 * Prüft einen Katalogtreffer des Modells.
 *
 * @param value - Vollständiger Eintrag aus `existing`
 * @returns ID mit Einschätzung oder `null`, wenn er unbrauchbar ist
 */
export function parseExistingItem(
  value: unknown,
): { destinationId: number; assessment: Assessment } | null {
  const { data } = existingItem.safeParse(value);
  if (!data) return null;
  const { destinationId, ...assessment } = data;
  return { destinationId, assessment };
}

/**
 * Prüft ein neues Ziel des Modells.
 *
 * @param value - Vollständiger Eintrag aus `suggestions`
 * @returns Neues Ziel mit Suchbegriff für das Foto oder `null`, wenn es unbrauchbar ist
 */
export function parseSuggestionItem(
  value: unknown,
): { suggestion: NewSuggestion; imageQuery?: string } | null {
  const { data } = suggestionItem.safeParse(value);
  if (!data) return null;
  const { imageQuery, ...suggestion } = data;
  return { suggestion, imageQuery };
}
