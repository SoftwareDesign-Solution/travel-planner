/**
 * Erkennt Bilder von Wikimedia Commons an ihrer Adresse.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Constants */

/** Original oder verkleinerte Fassung (`thumb/…/960px-…`); Gruppe 1 ist der Dateiname. */
const COMMONS_IMAGE_PATTERN =
  /^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/;

/* Functions */

/**
 * Seite eines Bildes bei Wikimedia Commons.
 *
 * @remarks
 * Die Bilder sind frei, verlangen aber meist die Nennung von Urheber und Lizenz. Beides
 * steht auf dieser Seite. Weil der Dateiname in der Bildadresse steckt, muss der Nachweis
 * nicht extra gespeichert werden.
 *
 * @param imageUrl - Bild-URL, auch leer
 * @returns Adresse der Seite oder `null`, wenn das Bild nicht von dort stammt
 */
export function getCommonsPageUrl(imageUrl: string): string | null {
  const fileName = COMMONS_IMAGE_PATTERN.exec(imageUrl)?.[1];
  return fileName ? `https://commons.wikimedia.org/wiki/File:${fileName}` : null;
}
