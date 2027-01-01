/**
 * Tests für die Login- und Registrierungsschemas.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { loginSchema, registerSchema } from './auth.schema';

/* Constants */
const validRegistration = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: '  Ada@Example.com ',
  password: 'geheim123',
  acceptTerms: true,
};

describe('loginSchema', () => {
  it('normalisiert die E-Mail-Adresse', () => {
    const result = loginSchema.parse({ email: ' Ada@Example.COM', password: 'x', remember: false });
    expect(result.email).toBe('ada@example.com');
  });

  it('verlangt ein Passwort, aber keine Mindestlänge', () => {
    expect(loginSchema.safeParse({ email: 'ada@example.com', password: '', remember: false }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'ada@example.com', password: 'x', remember: false }).success).toBe(true);
  });
});

describe('registerSchema', () => {
  it('akzeptiert gültige Daten', () => {
    expect(registerSchema.parse(validRegistration).email).toBe('ada@example.com');
  });

  it('meldet ein zu kurzes Passwort', () => {
    const result = registerSchema.safeParse({ ...validRegistration, password: 'kurz' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['password']);
  });

  it('verlangt die Zustimmung zu den Nutzungsbedingungen', () => {
    const result = registerSchema.safeParse({ ...validRegistration, acceptTerms: false });
    expect(result.error?.issues[0]?.message).toBe('Bitte akzeptiere die Nutzungsbedingungen.');
  });
});
