/**
 * Kürzt einen Text auf eine Höchstlänge und zeigt das mit „…“ an.
 *
 * @param text - Text, z. B. der Titel eines eigenen Ziels
 * @param maxLength - Höchstlänge einschließlich „…“
 * @returns Unveränderter oder gekürzter Text
 */
export function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}
