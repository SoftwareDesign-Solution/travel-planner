/**
 * Tests für die Auswahl von Provider und Datenquelle.
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import { getAvailableProviders, getDefaultProvider, resolveSelection } from './index';

/* Functions */

/** Ersetzt `useRuntimeConfig` von Nitro, sonst käme der Wert aus `NUXT_AI_PROVIDER`. */
function setProvider(provider: string) {
  vi.stubGlobal('useRuntimeConfig', () => ({ ai: { provider } }));
}

beforeEach(() => {
  setProvider('');
});

describe('getDefaultProvider', () => {
  it('nimmt den Provider aus der Umgebung', () => {
    setProvider('mock');
    expect(getDefaultProvider()).toBe('mock');
  });

  it('fällt ohne oder mit unbrauchbarer Einstellung auf „rules“ zurück', () => {
    for (const value of ['', 'gibt-es-nicht', 'llm']) {
      setProvider(value);
      expect(getDefaultProvider()).toBe('rules');
    }
  });
});

describe('getAvailableProviders', () => {
  it('nennt nur Provider, die arbeiten können', () => {
    expect(getAvailableProviders()).toEqual(['mock', 'rules']);
  });
});

describe('resolveSelection', () => {
  it('ergänzt die passende Datenquelle', () => {
    setProvider('rules');
    expect(resolveSelection({})).toMatchObject({ provider: { name: 'rules' }, mode: 'database' });
    expect(resolveSelection({ provider: 'mock' })).toMatchObject({ mode: 'hybrid' });
  });

  it('lehnt unmögliche Kombinationen ab', () => {
    expect(resolveSelection({ provider: 'rules', mode: 'external' })).toEqual({
      error: 'Der Provider „rules“ unterstützt die Datenquelle „external“ nicht.',
    });
    expect(resolveSelection({ provider: 'llm' })).toEqual({
      error: 'Der Provider „llm“ ist hier nicht verfügbar.',
    });
  });
});
