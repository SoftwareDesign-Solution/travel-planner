/**
 * Tests für `format-duration.ts`.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

import { formatDuration } from './format-duration';

describe('formatDuration', () => {
  it('formatiert einen einzelnen Tag im Singular', () => {
    expect(formatDuration(1)).toBe('1 Tag');
  });

  it('formatiert mehrere Tage im Plural', () => {
    expect(formatDuration(5)).toBe('5 Tage');
  });

  it('formatiert eine Spanne', () => {
    expect(formatDuration(7, 10)).toBe('7–10 Tage');
  });
});
