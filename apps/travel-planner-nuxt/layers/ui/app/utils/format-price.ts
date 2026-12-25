/**
 * formatPrice – formatiert einen Betrag in Euro für die Anzeige.
 *
 * @remarks
 * Ganze Euro ohne Nachkommastellen, deutsches Zahlenformat (z. B. „1.249 €“).
 * Mit `from: true` für Startpreise („ab 749 €“).
 *
 * Vor Phase 11b: `app/utils/format-price.ts`.
 */

/* Constants */

const priceFormatter = new Intl.NumberFormat('de-DE', {
  currency: 'EUR',
  maximumFractionDigits: 0,
  style: 'currency',
});

/* Interfaces / Types */

/** Optionen für {@link formatPrice}. */
export interface FormatPriceOptions {
  /** Als Startpreis mit „ab“ ausgeben. */
  from?: boolean;
}

/* Functions */

/**
 * Formatiert einen Betrag in Euro.
 *
 * @param price - Betrag in Euro
 * @param options - Formatierungsoptionen
 * @returns Formatierter Preis, z. B. „749 €“ oder „ab 749 €“
 */
export function formatPrice(price: number, options: FormatPriceOptions = {}): string {
  const formatted = priceFormatter.format(price);
  return options.from ? `ab ${formatted}` : formatted;
}
