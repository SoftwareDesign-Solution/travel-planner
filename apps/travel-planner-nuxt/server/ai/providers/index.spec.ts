/**
 * Tests für die Auswahl von Provider und Datenquelle.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import { getAvailableProviders, getDefaultProvider, resolveSelection } from './index';

/* Functions */

/** Einstellungen, mit denen `llm` verfügbar ist; das Modell wird hier nie aufgerufen. */
const LLM_CONFIG = {
  ai: { vendor: 'google', model: 'test-modell' },
  googleGenerativeAiApiKey: 'test-schluessel',
};

/** Ersetzt `useRuntimeConfig` von Nitro, sonst kämen die Werte aus der Umgebung. */
function setConfig(config: { ai?: Record<string, string> } & Record<string, unknown> = {}) {
  vi.stubGlobal('useRuntimeConfig', () => ({ ai: {}, ...config }));
}

/** Stellt nur den Provider ein. */
function setProvider(provider: string) {
  setConfig({ ai: { provider } });
}

beforeEach(() => {
  setConfig();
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

  it('nimmt „llm“, wenn Modell und Schlüssel da sind und nichts anderes eingestellt ist', () => {
    setConfig(LLM_CONFIG);
    expect(getDefaultProvider()).toBe('llm');
    setConfig({ ...LLM_CONFIG, ai: { ...LLM_CONFIG.ai, provider: 'rules' } });
    expect(getDefaultProvider()).toBe('rules');
  });
});

describe('getAvailableProviders', () => {
  it('nennt nur Provider, die arbeiten können', () => {
    expect(getAvailableProviders()).toEqual(['mock', 'rules']);
    setConfig(LLM_CONFIG);
    expect(getAvailableProviders()).toEqual(['mock', 'rules', 'llm']);
  });

  it('verlangt den Schlüssel des gewählten Anbieters', () => {
    const openai = { ...LLM_CONFIG, ai: { ...LLM_CONFIG.ai, vendor: 'openai' } };
    setConfig(openai);
    expect(getAvailableProviders()).not.toContain('llm');
    setConfig({ ...openai, openaiApiKey: 'test-schluessel' });
    expect(getAvailableProviders()).toContain('llm');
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
