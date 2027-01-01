/**
 * Tests für das User-Schema.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { publicUserSchema, userSchema } from './user.schema';

/* Constants */
const validUser = {
  id: 1,
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: ' Ada@Example.com ',
  password: 'geheim123',
};

describe('userSchema', () => {
  it('normalisiert die E-Mail-Adresse', () => {
    expect(userSchema.parse(validUser).email).toBe('ada@example.com');
  });

  it('meldet ungültige E-Mail und zu kurzes Passwort auf Deutsch', () => {
    const result = userSchema.safeParse({ ...validUser, email: 'keine-mail', password: 'kurz' });
    const messages = result.error?.issues.map((issue) => issue.message);

    expect(messages).toContain('Bitte gib eine gültige E-Mail-Adresse ein.');
    expect(messages).toContain('Das Passwort muss mindestens 8 Zeichen lang sein.');
  });

  it('verlangt Vor- und Nachnamen', () => {
    const result = userSchema.safeParse({ ...validUser, firstName: '  ', lastName: '' });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['firstName', 'lastName']);
  });
});

describe('publicUserSchema', () => {
  it('entfernt das Passwort', () => {
    expect(publicUserSchema.parse(validUser)).not.toHaveProperty('password');
  });
});
