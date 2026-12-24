/**
 * Tests für die Auswahl von Provider und Datenquelle.
 */

/* Imports */
import { afterEach, vi } from 'vitest';

import { getAvailableProviders, getDefaultProvider, resolveSelection } from './index';

// `server-only` bricht außerhalb von Server Components ab – im Test nicht nötig
vi.mock('server-only', () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getDefaultProvider', () => {
  it('nimmt den Provider aus der Umgebung', () => {
    vi.stubEnv('AI_PROVIDER', 'mock');
    expect(getDefaultProvider()).toBe('mock');
  });

  it('fällt ohne oder mit unbrauchbarer Einstellung auf „rules“ zurück', () => {
    for (const value of ['', 'gibt-es-nicht', 'llm']) {
      vi.stubEnv('AI_PROVIDER', value);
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
    vi.stubEnv('AI_PROVIDER', 'rules');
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
