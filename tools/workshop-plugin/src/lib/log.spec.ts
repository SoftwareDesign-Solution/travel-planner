/**
 * Tests für die farbige Ausgabe.
 */

/* Imports */
import { output } from '@nx/devkit';

import { added, logErrors, removed } from './log';

/* Tests */

describe('Ausgabe', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('färbt Wörter nur, wenn Farben erlaubt sind', () => {
    vi.stubEnv('NO_COLOR', undefined);
    vi.stubEnv('FORCE_COLOR', '1');
    expect(added('neu')).toBe('\u001b[32mneu\u001b[39m');

    vi.stubEnv('FORCE_COLOR', undefined);
    vi.stubEnv('NO_COLOR', '1');
    expect(removed('löschen')).toBe('löschen');
  });

  it('gibt Fehler als einen Block mit allen Ursachen aus', () => {
    const error = vi.spyOn(output, 'error').mockImplementation(() => undefined);
    vi.stubEnv('FORCE_COLOR', undefined);
    vi.stubEnv('NO_COLOR', '1');

    logErrors('2 Fehler', ['erster', 'zweiter']);

    expect(error).toHaveBeenCalledExactlyOnceWith({ title: '2 Fehler', bodyLines: ['✗ erster', '✗ zweiter'] });
  });
});
