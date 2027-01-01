/**
 * Fotos für die Höhepunkte eines gespeicherten KI-Ziels.
 *
 * @remarks
 * Gesucht wird erst beim Speichern: Im Panel sind die Höhepunkte nicht zu sehen, und für
 * verworfene Vorschläge wäre die Suche umsonst.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestionDetails, WishlistDetails } from '#shared/schemas/destination-details.schema';

import { findPlaceImages, searchImage } from '../services/wikimedia.service';

/* Constants */

/** Länger soll das Speichern nicht auf Fotos warten. */
const TIMEOUT_MS = 10_000;

/** Breite für die kleinen Karten der Detailseite. */
const IMAGE_WIDTH = 500;

/* Functions */

/**
 * Ergänzt die Höhepunkte um Fotos; ohne Treffer bleibt der Platz leer.
 *
 * @param details - Zusatzinformationen der KI
 * @param destinationTitle - Name des Ziels, macht die Suche genauer
 * @returns Zusatzinformationen, wie sie in der Wishlist stehen
 */
export async function addHighlightImages(
  details: SuggestionDetails,
  destinationTitle: string,
): Promise<WishlistDetails> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const images = await findPlaceImages(
    details.highlights.map(({ title }) => title),
    details.coordinates,
    signal,
    // Die Karten schneiden zu, dort passt auch ein Hochformat
    { town: destinationTitle, imageWidth: IMAGE_WIDTH, allowPortrait: true },
  );
  const highlights: WishlistDetails['highlights'] = [];
  // Was fehlt, nacheinander suchen: Gleichzeitige Suchen lehnt Wikimedia eher ab
  for (const [index, highlight] of details.highlights.entries()) {
    const imageUrl =
      images[index] ??
      (await searchImage(
        [`${highlight.title} ${destinationTitle}`, highlight.title],
        signal,
        IMAGE_WIDTH,
      ));
    highlights.push({ ...highlight, imageUrl });
  }
  // Ähnliche Ziele kennt die KI nicht, sie müssten aus dem Katalog stammen
  return { ...details, highlights, similarDestinationIds: [] };
}
