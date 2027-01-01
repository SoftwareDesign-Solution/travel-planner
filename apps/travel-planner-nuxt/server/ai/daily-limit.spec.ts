/**
 * Tests für das Tageslimit aus der Umgebung.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { vi } from 'vitest';

import { getDailyLimit } from './daily-limit';

/* Functions */

/** Ersetzt `useRuntimeConfig` von Nitro. */
function setDailyLimit(dailyLimit: unknown) {
  vi.stubGlobal('useRuntimeConfig', () => ({ ai: { dailyLimit } }));
}

describe('getDailyLimit', () => {
  it('nimmt den Wert aus der Umgebung', () => {
    // Nuxt liefert Zahlen aus der Umgebung als Zahl, nicht als Text
    for (const value of [500, '500']) {
      setDailyLimit(value);
      expect(getDailyLimit()).toBe(500);
    }
    setDailyLimit(0);
    expect(getDailyLimit()).toBe(0);
  });

  it('fällt ohne oder mit unbrauchbarem Wert auf 5 zurück', () => {
    for (const value of [undefined, '', ' ', 'viele', -1, 2.5]) {
      setDailyLimit(value);
      expect(getDailyLimit()).toBe(5);
    }
  });
});
