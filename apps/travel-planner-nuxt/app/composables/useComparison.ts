/**
 * useComparison – Reiseziele, die für einen Vergleich vorgemerkt sind.
 *
 * @remarks
 * `useState` legt den Zustand je Anfrage an und überträgt ihn vom Server in den
 * Browser. Ein `ref` außerhalb der Funktion gäbe es auf dem Server nur einmal für alle
 * Besucher.
 *
 * @workshop nuxt
 * @exercise nuxt/05.1 Reiseziele für einen Vergleich vormerken\Gemeinsamen Zustand anlegen
 */

/**
 * Liefert die vorgemerkten Reiseziele; alle Komponenten teilen sich denselben Zustand.
 *
 * @returns IDs der Reiseziele und `toggle` zum Vormerken und Entfernen
 */
export function useComparison() {
  const ids = useState<number[]>('comparison', () => []);

  function toggle(id: number) {
    ids.value = ids.value.includes(id)
      ? ids.value.filter((entry) => entry !== id)
      : [...ids.value, id];
  }

  return { ids, toggle };
}
