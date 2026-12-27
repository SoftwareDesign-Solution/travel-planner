/**
 * formatDuration – formatiert eine Reisedauer in Tagen für die Anzeige.
 *
 * @remarks
 * Einzelwert („1 Tag“, „5 Tage“) oder Spanne („7–10 Tage“).
 *
 * Vor Phase 11b: `app/utils/format-duration.ts`.
 */

/* Functions */

/**
 * Formatiert eine Reisedauer.
 *
 * @param duration - Dauer in Tagen bzw. Mindestdauer bei einer Spanne
 * @param durationMax - Maximale Dauer in Tagen, nur bei einer Spanne
 * @returns Formatierte Dauer, z. B. „5 Tage“ oder „7–10 Tage“
 */
export function formatDuration(duration: number, durationMax?: number): string {
  if (durationMax !== undefined && durationMax > duration) {
    return `${duration}–${durationMax} Tage`;
  }

  return duration === 1 ? '1 Tag' : `${duration} Tage`;
}
