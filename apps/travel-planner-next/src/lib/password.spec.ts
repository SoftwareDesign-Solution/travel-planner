/**
 * Tests für das Passwort-Hashing.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { hashPassword, verifyPassword } from './password';

describe('hashPassword / verifyPassword', () => {
  it('erkennt das richtige Passwort und lehnt falsche ab', async () => {
    const stored = await hashPassword('geheim123');

    expect(await verifyPassword('geheim123', stored)).toBe(true);
    expect(await verifyPassword('geheim124', stored)).toBe(false);
  });

  it('speichert kein Klartext-Passwort und nutzt ein zufälliges Salt', async () => {
    const first = await hashPassword('geheim123');
    const second = await hashPassword('geheim123');

    expect(first).toMatch(/^scrypt\$131072\$8\$1\$/);
    expect(first).not.toContain('geheim123');
    expect(first).not.toBe(second);
  });

  it('lehnt unbekannte Formate ab', async () => {
    expect(await verifyPassword('geheim123', 'klartext')).toBe(false);
    expect(await verifyPassword('geheim123', '$2b$10$bcrypt-hash')).toBe(false);
  });
});
