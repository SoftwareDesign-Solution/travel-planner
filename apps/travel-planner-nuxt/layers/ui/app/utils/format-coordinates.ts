/**
 * formatCoordinates – formatiert Geokoordinaten für die Anzeige, z. B. „35.0116° N, 135.7681° E“.
 *
 * @remarks
 * Vier Nachkommastellen (ca. 11 m Genauigkeit), Himmelsrichtung statt Vorzeichen.
 */

/* Imports */

/* Interfaces / Types */

/** Breiten- und Längengrad in Dezimalgrad; passt zum gleichnamigen Typ der App. */
interface Coordinates {
  latitude: number;
  longitude: number;
}

/* Functions */

/**
 * Formatiert Breiten- und Längengrad.
 *
 * @param coordinates - Breiten- und Längengrad in Dezimalgrad
 * @returns Formatierter Text, z. B. „38.7223° N, 9.1393° W“
 */
export function formatCoordinates({ latitude, longitude }: Coordinates): string {
  const lat = `${Math.abs(latitude).toFixed(4)}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lng = `${Math.abs(longitude).toFixed(4)}° ${longitude >= 0 ? 'E' : 'W'}`;
  return `${lat}, ${lng}`;
}
