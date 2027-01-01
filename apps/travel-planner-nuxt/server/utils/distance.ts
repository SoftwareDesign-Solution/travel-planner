/**
 * Entfernung zwischen zwei Koordinaten.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Interfaces / Types */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/* Constants */
const EARTH_RADIUS_KM = 6371;

/* Functions */

/** Grad in Bogenmaß. */
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Luftlinie in Kilometern (Haversine-Formel).
 */
export function getDistanceKm(from: Coordinates, to: Coordinates): number {
  const latitude = toRadians(to.latitude - from.latitude);
  const longitude = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(latitude / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitude / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, a)));
}
