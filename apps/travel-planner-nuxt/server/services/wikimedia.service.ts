/**
 * Wikimedia-Service – findet Fotos für neue Ziele der KI bei Wikimedia Commons.
 *
 * @remarks
 * Ein Sprachmodell kennt keine gültigen Bildadressen und würde sie erfinden. Es liefert
 * deshalb nur Namen und einen Suchbegriff, die Adresse findet der Server. Ein Schlüssel
 * ist nicht nötig. Ohne Treffer gibt es kein Bild; der Vorschlag hängt nicht davon ab.
 *
 * Zwei Wege:
 * 1. {@link findPlaceImages}: Der Name führt zum deutschen Wikipedia-Artikel, der zum
 *    Eintrag bei Wikidata, und dort ist für viele Orte ein Foto hinterlegt. Drei
 *    Anfragen, egal für wie viele Orte.
 * 2. {@link searchImage}: Volltextsuche bei Commons, wenn dort nichts hinterlegt ist. Sie
 *    weist Anfragen von Programmen oft mit „Search is currently too busy“ ab und reicht
 *    allein deshalb nicht.
 *
 * Wikimedia verlangt einen `User-Agent`, der die App und einen Kontakt nennt
 * (https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy).
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { setTimeout as wait } from 'node:timers/promises';
import { z } from 'zod';

import { type Coordinates, getDistanceKm } from '../utils/distance';

/* Interfaces / Types */

/** Wonach für ein Ziel gesucht wird. */
export interface DestinationImageRequest {
  /** Namen von Orten, der wichtigste zuerst: das Ziel, danach seine Höhepunkte. */
  places: string[];
  /** Lage des Ziels, falls bekannt. */
  near: Coordinates | null;
  /** Suchbegriffe, falls zu keinem Ort ein Foto hinterlegt ist. */
  queries: string[];
}

/** Angaben zu {@link findPlaceImages}, die fehlen dürfen. */
export interface PlaceImageOptions {
  /** Name des Ziels, z. B. „Rom“; findet auch Artikel wie „Pantheon (Rom)“. */
  town?: string;
  /** Breite des Bildes, z. B. 500 für kleine Karten. */
  imageWidth?: number;
  /** Nimmt auch ein Hochformat, wenn es kein Querformat gibt; für Karten, die zuschneiden. */
  allowPortrait?: boolean;
}

/* Constants */
const WIKIPEDIA_API_URL = 'https://de.wikipedia.org/w/api.php';
const WIKIDATA_API_URL = 'https://www.wikidata.org/w/api.php';
const COMMONS_API_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT =
  'TravelPlannerWorkshop/1.0 (https://github.com/SoftwareDesign-Solution/travel-planner)';

/** Breite für Karten und Detailseite. Wikimedia liefert nur bestimmte Größen: 500, 960, 1280 … */
const IMAGE_WIDTH = 1280;

/** So viele Treffer werden angesehen, bis einer passt. */
const SEARCH_LIMIT = 10;

/** Querformat, das in die Karten passt; keine Hochformate und Panoramen. */
const ASPECT_RATIO = { min: 1.2, max: 2.2 };

/** Mit `allowPortrait`: auch Hochformate, aber keine Streifen, von denen nur ein Ausschnitt bliebe. */
const CROPPED_ASPECT_RATIO = { min: 0.5, max: 2.2 };

/** Dateinamen, die auf kein Foto des Ortes hindeuten. */
const NO_PHOTO_PATTERN =
  /(?:^|[^\p{L}])(?:wappen|flagge|karte|stadtplan|logo|montage|collage|coat of arms|flag|map|svg)(?:$|[^\p{L}])/iu;

/** Trennt mehrere Orte in einem Namen, z. B. „Vatikan & Petersdom“ oder „Dom (Altstadt)“. */
const PLACE_SEPARATOR = /\s+(?:&|\+|und|sowie|mit|[-–])\s+|\s*[/()]\s*/i;

/** Weiter entfernt ist ein anderer Ort mit gleichem Namen gemeint. */
const MAX_DISTANCE_KM = 200;

/** So viele Titel nimmt die API von Wikipedia je Anfrage an. */
const MAX_TITLES = 50;

/** Höchstdauer einer Anfrage. */
const TIMEOUT_MS = 5_000;

/** Pause, bevor eine überlastete Suche noch einmal gefragt wird. */
const RETRY_DELAY_MS = 1_000;

/* Schemas */

/** Von allen Antworten nur der Teil, den wir brauchen. */
const imageSchema = z.object({ width: z.number(), height: z.number(), thumburl: z.url() });

/** Liste mit mindestens einem Bild; als Tupel, damit TypeScript den ersten Eintrag kennt. */
const imageInfoSchema = z.tuple([imageSchema], imageSchema);

/** Aus „rom“ wird „Rom“ (`normalized`), aus „Fontana di Trevi“ „Trevi-Brunnen“ (`redirects`). */
const renamesSchema = z.array(z.object({ from: z.string(), to: z.string() })).default([]);

const articlesSchema = z.object({
  query: z.object({
    normalized: renamesSchema,
    redirects: renamesSchema,
    pages: z.array(
      z.object({
        title: z.string(),
        pageprops: z.object({ wikibase_item: z.string().optional() }).optional(),
      }),
    ),
  }),
});

const entitiesSchema = z.object({
  entities: z.record(
    z.string(),
    z.object({
      claims: z
        .object({
          /** P18: Bild, als Dateiname bei Commons. */
          P18: z
            .array(
              z.object({
                rank: z.enum(['preferred', 'normal', 'deprecated']),
                mainsnak: z.object({ datavalue: z.object({ value: z.string() }).optional() }),
              }),
            )
            .default([]),
          /** P625: Koordinaten. */
          P625: z
            .array(
              z.object({
                mainsnak: z.object({
                  datavalue: z
                    .object({ value: z.object({ latitude: z.number(), longitude: z.number() }) })
                    .optional(),
                }),
              }),
            )
            .default([]),
        })
        // Einträge ohne Angaben liefern statt des Objekts teils eine leere Liste
        .optional()
        .catch(undefined),
    }),
  ),
});

const filesSchema = z.object({
  query: z.object({
    normalized: renamesSchema,
    // Fehlt die Datei, fehlt auch `imageinfo`
    pages: z.array(z.object({ title: z.string(), imageinfo: imageInfoSchema.optional() })),
  }),
});

const searchResponseSchema = z.object({
  /** Fehler trotz Status 200, z. B. `cirrussearch-too-busy-error`. */
  error: z.object({ code: z.string() }).optional(),
  /** Fehlt ohne Treffer. */
  query: z
    .object({
      pages: z.array(
        z.object({
          title: z.string(),
          /** Platz in der Trefferliste; `pages` selbst ist nicht danach sortiert. */
          index: z.number(),
          imageinfo: imageInfoSchema,
        }),
      ),
    })
    .optional(),
});

/* Functions */

/** Ruft eine der drei APIs auf. */
async function request(
  apiUrl: string,
  params: Record<string, string>,
  signal: AbortSignal,
): Promise<unknown> {
  const query = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  const response = await fetch(`${apiUrl}?${query}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return response.json();
}

/** Ein Fehler kostet nur das Bild, daher eine Warnung; die Ursache steht im Server-Log. */
function logWarning(label: string, error: unknown, signal: AbortSignal): void {
  // Vom Benutzer abgebrochen ist kein Fehler, eine abgelaufene Frist schon
  if (signal.aborted && signal.reason?.name !== 'TimeoutError') return;
  console.warn(`Bildsuche „${label}“:`, error instanceof Error ? error.message : 'Fehler');
}

/** Ist es ein Foto im passenden Format und groß genug? */
function isSuitable(
  title: string,
  { width, height }: { width: number; height: number },
  imageWidth: number,
  aspectRatio = ASPECT_RATIO,
): boolean {
  const ratio = width / height;
  return (
    width >= imageWidth &&
    ratio >= aspectRatio.min &&
    ratio <= aspectRatio.max &&
    !NO_PHOTO_PATTERN.test(title)
  );
}

/** Bildadresse ohne die angehängten Parameter für die Statistik. */
const toImageUrl = (thumburl: string) => thumburl.replace(/\?.*$/, '');

/** Folgt Umbenennungen, damit sich eine Antwort ihrem Namen zuordnen lässt. */
function rename(title: string, renames: { from: string; to: string }[]): string {
  return renames.find(({ from }) => from === title)?.to ?? title;
}

/**
 * Namen, unter denen es einen Artikel geben könnte: der ganze Name, danach seine Teile.
 * Zu „Vatikan & Petersdom“ gibt es keinen Artikel, zu „Petersdom“ schon.
 *
 * Mit `town` kommt jeweils der Name mit Ort davor: „Pantheon“ beschreibt den Begriff
 * allgemein, das Bauwerk steht unter „Pantheon (Rom)“.
 */
function getArticleNames(place: string, town?: string): string[] {
  // `|` trennt in der API die Titel
  const name = place.replaceAll('|', ' ').trim();
  const names = [name, ...name.split(PLACE_SEPARATOR)].filter(Boolean);
  const withTown = names.flatMap((part) =>
    town && part !== town && !part.includes('(') ? [`${part} (${town})`, part] : [part],
  );
  return [...new Set(withTown)];
}

/** Wikidata-ID je Ort über den Artikel mit diesem Namen, sonst `undefined`. */
async function getEntityIds(
  places: string[],
  signal: AbortSignal,
): Promise<(string | undefined)[]> {
  const { query } = articlesSchema.parse(
    await request(
      WIKIPEDIA_API_URL,
      {
        action: 'query',
        titles: places.join('|'),
        redirects: '1',
        prop: 'pageprops',
        ppprop: 'wikibase_item',
      },
      signal,
    ),
  );
  return places.map((place) => {
    const title = rename(rename(place, query.normalized), query.redirects);
    return query.pages.find((page) => page.title === title)?.pageprops?.wikibase_item;
  });
}

/**
 * Dateinamen der hinterlegten Fotos je Wikidata-ID, die bevorzugten zuerst.
 *
 * @remarks
 * Nur Einträge mit Koordinaten in der Nähe zählen. „Altstadt“ führt sonst zum Artikel
 * über Altstädte im Allgemeinen, und gleichnamige Orte gibt es auch woanders.
 */
async function getPhotoFiles(
  ids: string[],
  near: Coordinates | null,
  signal: AbortSignal,
): Promise<Map<string, string[]>> {
  const { entities } = entitiesSchema.parse(
    await request(
      WIKIDATA_API_URL,
      { action: 'wbgetentities', ids: ids.join('|'), props: 'claims' },
      signal,
    ),
  );
  const files = new Map<string, string[]>();
  for (const [id, { claims }] of Object.entries(entities)) {
    const position = claims?.P625[0]?.mainsnak.datavalue?.value;
    if (!claims || !position) continue;
    if (near && getDistanceKm(near, position) > MAX_DISTANCE_KM) continue;

    const photos = claims.P18.filter(({ rank }) => rank !== 'deprecated');
    files.set(
      id,
      [
        ...photos.filter(({ rank }) => rank === 'preferred'),
        ...photos.filter(({ rank }) => rank === 'normal'),
      ].flatMap(({ mainsnak }) => mainsnak.datavalue?.value ?? []),
    );
  }
  return files;
}

/**
 * Bildadresse je Datei, getrennt nach Querformat und übrigen Formaten. Ungeeignete Bilder
 * fehlen; ohne `allowPortrait` bleibt `others` leer.
 */
async function getImageUrls(
  files: string[],
  { imageWidth, allowPortrait }: { imageWidth: number; allowPortrait: boolean },
  signal: AbortSignal,
): Promise<{ landscape: Map<string, string>; others: Map<string, string> }> {
  const { query } = filesSchema.parse(
    await request(
      COMMONS_API_URL,
      {
        action: 'query',
        // Höchstens 50 Titel je Anfrage
        titles: files
          .slice(0, 50)
          .map((file) => `File:${file}`)
          .join('|'),
        prop: 'imageinfo',
        iiprop: 'url|size',
        iiurlwidth: String(imageWidth),
      },
      signal,
    ),
  );
  const landscape = new Map<string, string>();
  const others = new Map<string, string>();
  for (const file of files) {
    const title = rename(`File:${file}`, query.normalized);
    const image = query.pages.find((page) => page.title === title)?.imageinfo?.[0];
    if (!image) continue;
    const imageUrl = toImageUrl(image.thumburl);
    if (isSuitable(file, image, imageWidth)) landscape.set(file, imageUrl);
    else if (allowPortrait && isSuitable(file, image, imageWidth, CROPPED_ASPECT_RATIO)) {
      others.set(file, imageUrl);
    }
  }
  return { landscape, others };
}

/**
 * Findet die bei Wikidata hinterlegten Fotos zu Orten.
 *
 * @param places - Namen auf Deutsch, z. B. „Rom“ oder „Kolosseum“
 * @param near - Lage des Ziels; schließt gleichnamige Orte woanders aus
 * @param signal - Bricht die Suche ab
 * @param options - Name des Ziels, Bildbreite und erlaubte Formate
 * @returns Bild-URL oder `null` je Ort, in derselben Reihenfolge
 */
export async function findPlaceImages(
  places: string[],
  near: Coordinates | null,
  signal: AbortSignal,
  { town, imageWidth = IMAGE_WIDTH, allowPortrait = false }: PlaceImageOptions = {},
): Promise<(string | null)[]> {
  const namesByPlace = places.map((place) => getArticleNames(place, town?.trim()));
  const names = [...new Set(namesByPlace.flat())].slice(0, MAX_TITLES);
  const nothing = places.map(() => null);
  if (names.length === 0) return nothing;

  try {
    const entityIds = await getEntityIds(names, signal);
    const ids = [...new Set(entityIds.filter((id) => id !== undefined))];
    if (ids.length === 0) return nothing;

    const files = await getPhotoFiles(ids, near, signal);
    const allFiles = [...new Set([...files.values()].flat())];
    if (allFiles.length === 0) return nothing;

    const { landscape, others } = await getImageUrls(allFiles, { imageWidth, allowPortrait }, signal);
    return namesByPlace.map((placeNames) => {
      // Genauere Namen und bevorzugte Fotos stehen vorn
      const candidates = placeNames.flatMap(
        (name) => files.get(entityIds[names.indexOf(name)] ?? '') ?? [],
      );
      const findUrl = (urls: Map<string, string>) =>
        candidates.map((file) => urls.get(file)).find((imageUrl) => imageUrl !== undefined);
      return findUrl(landscape) ?? findUrl(others) ?? null;
    });
  } catch (error) {
    logWarning(places.join(', '), error, signal);
    return nothing;
  }
}

/** Sucht mit einem Begriff und nimmt den besten passenden Treffer. */
async function search(
  query: string,
  signal: AbortSignal,
  imageWidth: number,
): Promise<string | null> {
  const params = {
    action: 'query',
    generator: 'search',
    // Namensraum 6: Dateien; `bitmap` schließt Zeichnungen (SVG), Videos und PDFs aus
    gsrnamespace: '6',
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: String(SEARCH_LIMIT),
    prop: 'imageinfo',
    iiprop: 'url|size',
    iiurlwidth: String(imageWidth),
  };
  let result = searchResponseSchema.parse(await request(COMMONS_API_URL, params, signal));
  if (result.error) {
    await wait(RETRY_DELAY_MS, undefined, { signal });
    result = searchResponseSchema.parse(await request(COMMONS_API_URL, params, signal));
  }
  if (result.error) throw new Error(result.error.code);

  const match = (result.query?.pages ?? [])
    .sort((a, b) => a.index - b.index)
    .find(({ title, imageinfo: [image] }) => isSuitable(title, image, imageWidth));
  return match ? toImageUrl(match.imageinfo[0].thumburl) : null;
}

/**
 * Sucht ein Foto im Querformat über die Volltextsuche.
 *
 * @param queries - Suchbegriffe, der genaueste zuerst; der nächste zählt, wenn nichts passt
 * @param signal - Bricht die Suche ab
 * @param imageWidth - Breite des Bildes, z. B. 500 für kleine Karten
 * @returns Bild-URL oder `null`
 */
export async function searchImage(
  queries: string[],
  signal: AbortSignal,
  imageWidth = IMAGE_WIDTH,
): Promise<string | null> {
  try {
    for (const query of new Set(queries)) {
      const imageUrl = await search(query, signal, imageWidth);
      if (imageUrl) return imageUrl;
    }
  } catch (error) {
    logWarning(queries[0] ?? '', error, signal);
  }
  return null;
}

/**
 * Findet ein Foto für ein Ziel: das hinterlegte Foto des Ziels, sonst das eines seiner
 * Höhepunkte, sonst einen Treffer der Suche.
 *
 * @param imageRequest - Orte, Lage und Suchbegriffe
 * @param signal - Bricht die Suche ab
 * @returns Bild-URL oder `null`
 */
export async function findDestinationImage(
  { places, near, queries }: DestinationImageRequest,
  signal: AbortSignal,
): Promise<string | null> {
  const images = await findPlaceImages(places, near, signal, { town: places[0] });
  return images.find((imageUrl) => imageUrl !== null) ?? searchImage(queries, signal);
}
