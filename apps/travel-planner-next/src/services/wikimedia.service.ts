/**
 * Wikimedia-Service – sucht Fotos für neue Ziele der KI bei Wikimedia Commons.
 *
 * @remarks
 * Ein Sprachmodell kennt keine gültigen Bildadressen und würde sie erfinden. Es liefert
 * deshalb nur einen Suchbegriff, die Adresse findet der Server. Ein Schlüssel ist nicht
 * nötig. Scheitert die Suche, gibt es kein Bild; der Vorschlag hängt nicht davon ab.
 *
 * Wikimedia verlangt einen `User-Agent`, der die App und einen Kontakt nennt
 * (https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy).
 */

/* Imports */
import 'server-only';
import { z } from 'zod';

/* Constants */
const API_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT =
  'TravelPlannerWorkshop/1.0 (https://github.com/SoftwareDesign-Solution/travel-planner)';

/** Breite des Bildes; Wikimedia liefert nur bestimmte Größen, 960 gehört dazu. */
const IMAGE_WIDTH = 960;

/** So viele Treffer werden angesehen, bis einer passt. */
const SEARCH_LIMIT = 10;

/** Querformat, das in die Karten passt; keine Hochformate und Panoramen. */
const ASPECT_RATIO = { min: 1.2, max: 2.2 };

/** Dateinamen, die auf kein Foto des Ortes hindeuten. */
const NO_PHOTO_PATTERN =
  /(?:^|[^\p{L}])(?:wappen|flagge|karte|stadtplan|logo|coat of arms|flag|map)(?:$|[^\p{L}])/iu;

/** Länger soll ein Vorschlag nicht auf sein Bild warten. */
const TIMEOUT_MS = 3_000;

/** Gleiche Suchen einen Tag lang aus dem Cache beantworten. */
const CACHE_SECONDS = 86_400;

/* Schemas */

/** Der Teil der Antwort, den wir brauchen; ohne Treffer fehlt `query`. */
const searchResponseSchema = z.object({
  query: z
    .object({
      pages: z.array(
        z.object({
          title: z.string(),
          /** Platz in der Trefferliste; `pages` selbst ist nicht danach sortiert. */
          index: z.number(),
          imageinfo: z
            .array(z.object({ width: z.number(), height: z.number(), thumburl: z.url() }))
            .min(1),
        }),
      ),
    })
    .optional(),
});

/* Functions */

/** Sucht mit einem Begriff und nimmt den besten passenden Treffer. */
async function search(query: string, signal: AbortSignal): Promise<string | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    generator: 'search',
    // Namensraum 6: Dateien; `bitmap` schließt Zeichnungen (SVG), Videos und PDFs aus
    gsrnamespace: '6',
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: String(SEARCH_LIMIT),
    prop: 'imageinfo',
    iiprop: 'url|size',
    iiurlwidth: String(IMAGE_WIDTH),
  });
  const response = await fetch(`${API_URL}?${params}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    next: { revalidate: CACHE_SECONDS },
  });
  if (!response.ok) throw new Error(`Status ${response.status}`);

  const pages = searchResponseSchema.parse(await response.json()).query?.pages ?? [];
  const match = pages
    .sort((a, b) => a.index - b.index)
    .find(({ title, imageinfo: [{ width, height }] }) => {
      const ratio = width / height;
      return (
        width >= IMAGE_WIDTH &&
        ratio >= ASPECT_RATIO.min &&
        ratio <= ASPECT_RATIO.max &&
        !NO_PHOTO_PATTERN.test(title)
      );
    });
  // Ohne die angehängten Parameter für die Statistik
  return match ? match.imageinfo[0].thumburl.split('?')[0] : null;
}

/**
 * Sucht ein Foto im Querformat.
 *
 * @param queries - Suchbegriffe, der genaueste zuerst; der nächste zählt, wenn nichts passt
 * @param signal - Bricht die Suche ab
 * @returns Bild-URL oder `null`
 */
export async function searchImage(queries: string[], signal: AbortSignal): Promise<string | null> {
  try {
    for (const query of new Set(queries)) {
      const imageUrl = await search(query, signal);
      if (imageUrl) return imageUrl;
    }
  } catch (error) {
    if (!signal.aborted) {
      console.error('Bildsuche:', error instanceof Error ? error.message : 'Fehler');
    }
  }
  return null;
}
