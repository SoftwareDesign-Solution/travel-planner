/**
 * Tests für die Sitzungs-Verschlüsselung.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { decryptSession, encryptSession } from './session-crypto';

const SECRET = 'a'.repeat(32);
const NOW = 1_800_000_000_000;
const payload = { userId: 7, expiresAt: NOW + 60_000 };

describe('encryptSession / decryptSession', () => {
  it('liest eine gültige Sitzung wieder ein', () => {
    expect(decryptSession(encryptSession(payload, SECRET), SECRET, NOW)).toEqual(payload);
  });

  it('erzeugt bei jedem Aufruf einen anderen Wert (zufälliger IV)', () => {
    expect(encryptSession(payload, SECRET)).not.toBe(encryptSession(payload, SECRET));
  });

  it('enthält die Benutzer-ID nicht im Klartext', () => {
    const value = encryptSession(payload, SECRET);
    expect(Buffer.from(value, 'base64url').toString('utf8')).not.toContain('userId');
  });

  it('lehnt abgelaufene Sitzungen ab', () => {
    expect(decryptSession(encryptSession(payload, SECRET), SECRET, NOW + 120_000)).toBeNull();
  });

  it('lehnt veränderte Werte und fremde Schlüssel ab', () => {
    const value = encryptSession(payload, SECRET);
    const tampered = `${value.slice(0, -2)}${value.endsWith('AA') ? 'BB' : 'AA'}`;

    expect(decryptSession(tampered, SECRET, NOW)).toBeNull();
    expect(decryptSession(value, 'b'.repeat(32), NOW)).toBeNull();
    expect(decryptSession('kein-gültiger-wert', SECRET, NOW)).toBeNull();
    expect(decryptSession(undefined, SECRET, NOW)).toBeNull();
  });

  it('verlangt ein ausreichend langes Geheimnis', () => {
    expect(() => encryptSession(payload, 'zu-kurz')).toThrow(/SESSION_SECRET/);
  });
});
