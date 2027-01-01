/**
 * Tests für die Prompts. Ob das Modell sich daran hält, zeigt nur ein echter Aufruf.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import type { SuggestContext } from '../providers/types';

import { buildResearchPrompt, buildSuggestPrompt } from './prompt';

/* Constants */
const CONTEXT: SuggestContext = {
  mode: 'hybrid',
  catalog: [],
  wishlist: [],
  topTags: ['Kulinarik', 'Strand'],
  period: { startDate: '2026-12-24', endDate: '2026-12-31' },
  wish: 'Hamburg',
};

describe('Prompts', () => {
  it('machen den Wunsch zur Pflicht, schon bei der Recherche', () => {
    for (const { system } of [buildSuggestPrompt(CONTEXT), buildResearchPrompt(CONTEXT)]) {
      expect(system).toContain('Der Wunsch ist Pflicht');
      expect(system).toContain('Der genannte Ort kommt zuerst');
    }
    expect(buildSuggestPrompt(CONTEXT).user).toMatch(/^Wunsch: "Hamburg"\n/);
    expect(buildResearchPrompt(CONTEXT).prompt).toMatch(/^Wunsch: "Hamburg"\n/);
  });

  it('gewichten ohne Wunsch Reisezeit und Typen', () => {
    const { system, user } = buildSuggestPrompt({ ...CONTEXT, wish: undefined });
    expect(system).not.toContain('Der Wunsch ist Pflicht');
    expect(system).toContain('Es gibt keinen Wunsch');
    expect(user).toMatch(/^Wunsch: –\n/);
  });
});
