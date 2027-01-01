/**
 * Tests für das Tageslimit aus der Umgebung.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { afterEach, vi } from 'vitest';

import { getDailyLimit } from './daily-limit';

vi.mock('server-only', () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getDailyLimit', () => {
  it('nimmt den Wert aus der Umgebung', () => {
    vi.stubEnv('AI_DAILY_LIMIT', '500');
    expect(getDailyLimit()).toBe(500);
    vi.stubEnv('AI_DAILY_LIMIT', '0');
    expect(getDailyLimit()).toBe(0);
  });

  it('fällt ohne oder mit unbrauchbarem Wert auf 5 zurück', () => {
    for (const value of [undefined, '', ' ', 'viele', '-1', '2.5']) {
      vi.stubEnv('AI_DAILY_LIMIT', value);
      expect(getDailyLimit()).toBe(5);
    }
  });
});
