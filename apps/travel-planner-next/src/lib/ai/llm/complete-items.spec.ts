/**
 * Tests für das Erkennen fertiger Einträge beim Streaming.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { createItemReader } from './complete-items';

describe('createItemReader', () => {
  it('gibt einen Eintrag erst frei, wenn der nächste beginnt', () => {
    const read = createItemReader();
    expect(read({})).toEqual([]);
    expect(read({ existing: [] })).toEqual([]);
    expect(read({ existing: ['a (halb)'] })).toEqual([]);
    expect(read({ existing: ['a', 'b (halb)'] })).toEqual([{ list: 'existing', value: 'a' }]);
    // Mit der zweiten Liste ist die erste fertig
    expect(read({ existing: ['a', 'b'], suggestions: [] })).toEqual([
      { list: 'existing', value: 'b' },
    ]);
    expect(read({ existing: ['a', 'b'], suggestions: ['c'] })).toEqual([]);
    expect(read({ existing: ['a', 'b'], suggestions: ['c'] }, true)).toEqual([
      { list: 'suggestions', value: 'c' },
    ]);
  });

  it('kommt mit umgekehrter Reihenfolge der Listen zurecht', () => {
    const read = createItemReader();
    expect(read({ suggestions: ['c'], existing: ['a (halb)'] })).toEqual([
      { list: 'suggestions', value: 'c' },
    ]);
    expect(read({ suggestions: ['c'], existing: ['a'] }, true)).toEqual([
      { list: 'existing', value: 'a' },
    ]);
  });
});
