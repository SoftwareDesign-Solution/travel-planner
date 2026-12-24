/**
 * Grobe Schätzung der Token-Anzahl eines Textes.
 *
 * @remarks
 * Faustregel: rund vier Zeichen je Token. Die genaue Zahl kennt nur der Anbieter
 * (`usage` in der Antwort); für ein Gefühl für die Größe eines Prompts genügt es.
 *
 * @param text - Text, z. B. der System-Prompt
 * @returns Geschätzte Anzahl, aufgerundet
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
