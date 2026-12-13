/**
 * Tests für die JWT-Hilfen.
 */

/* Imports */
import { getTokenExpiry, isExpired } from './jwt';

/** Baut ein unsigniertes Test-Token mit dem angegebenen Payload. */
function createToken(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signatur`;
}

describe('getTokenExpiry', () => {
  it('liest exp in Millisekunden', () => {
    expect(getTokenExpiry(createToken({ sub: '1', exp: 1_800_000_000 }))).toBe(1_800_000_000_000);
  });

  it('liefert null bei fehlendem exp oder kaputtem Token', () => {
    expect(getTokenExpiry(createToken({ sub: '1' }))).toBeNull();
    expect(getTokenExpiry('kein-token')).toBeNull();
    expect(getTokenExpiry('a.%%%.c')).toBeNull();
  });
});

describe('isExpired', () => {
  it('vergleicht mit dem aktuellen Zeitpunkt', () => {
    expect(isExpired(1000, 999)).toBe(false);
    expect(isExpired(1000, 1000)).toBe(true);
  });
});
