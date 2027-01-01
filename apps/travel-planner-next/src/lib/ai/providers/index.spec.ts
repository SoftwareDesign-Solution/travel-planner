/**
 * Tests für die Auswahl von Provider und Datenquelle.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { afterEach, beforeEach, vi } from 'vitest';

import { getAvailableProviders, getDefaultProvider, resolveSelection } from './index';

// `server-only` bricht außerhalb von Server Components ab – im Test nicht nötig
vi.mock('server-only', () => ({}));

/** Schaltet `llm` frei; das Modell wird in diesen Tests nie aufgerufen. */
function enableLlm() {
  vi.stubEnv('AI_VENDOR', 'google');
  vi.stubEnv('AI_MODEL', 'test-modell');
  vi.stubEnv('GOOGLE_GENERATIVE_AI_API_KEY', 'test-schluessel');
}

// Unabhängig von der Umgebung, in der die Tests laufen
beforeEach(() => {
  for (const name of ['AI_VENDOR', 'AI_MODEL', 'GOOGLE_GENERATIVE_AI_API_KEY', 'OPENAI_API_KEY']) {
    vi.stubEnv(name, '');
  }
});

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

  it('nimmt „llm“, wenn Modell und Schlüssel da sind und nichts anderes eingestellt ist', () => {
    enableLlm();
    vi.stubEnv('AI_PROVIDER', '');
    expect(getDefaultProvider()).toBe('llm');
    vi.stubEnv('AI_PROVIDER', 'rules');
    expect(getDefaultProvider()).toBe('rules');
  });
});

describe('getAvailableProviders', () => {
  it('nennt nur Provider, die arbeiten können', () => {
    expect(getAvailableProviders()).toEqual(['mock', 'rules']);
    enableLlm();
    expect(getAvailableProviders()).toEqual(['mock', 'rules', 'llm']);
  });

  it('verlangt den Schlüssel des gewählten Anbieters', () => {
    enableLlm();
    vi.stubEnv('AI_VENDOR', 'openai');
    expect(getAvailableProviders()).not.toContain('llm');
    vi.stubEnv('OPENAI_API_KEY', 'test-schluessel');
    expect(getAvailableProviders()).toContain('llm');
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
