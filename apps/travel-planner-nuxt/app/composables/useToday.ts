/**
 * useToday – der heutige Tag als `JJJJ-MM-TT`, beim Server-Rendern festgelegt.
 *
 * @remarks
 * `useState` überträgt den Wert vom Server in den Browser. Rechnete der Browser
 * den Tag selbst aus, könnte er kurz nach Mitternacht oder in einer anderen
 * Zeitzone einen anderen Tag sehen als der Server – Status wie „in 23 Tagen“
 * und die Datumsregel im Formular wichen dann ab (Hydration Mismatch).
 * Next.js: die Seite gibt `today` als Prop an die Client-Komponenten.
 *
 * @returns Reaktiver Wert mit dem heutigen Tag
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */
export function useToday() {
  return useState('today', () => toIsoDate(new Date()));
}
