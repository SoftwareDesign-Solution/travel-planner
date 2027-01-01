/**
 * Grobe Schätzung der Token-Anzahl eines Textes.
 *
 * @remarks
 * Faustregel: rund vier Zeichen je Token. Die genaue Zahl kennt nur der Anbieter
 * (`usage` in der Antwort); für ein Gefühl für die Größe eines Prompts genügt es.
 *
 * @param text - Text, z. B. der System-Prompt
 * @returns Geschätzte Anzahl, aufgerundet
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
