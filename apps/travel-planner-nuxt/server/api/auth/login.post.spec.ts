/**
 * Tests für POST /api/auth/login.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { findUserByEmail } from '../../services/auth.service';
import { auth, fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';
import handler from './login.post';

vi.mock('../../services/auth.service', () => ({ findUserByEmail: vi.fn() }));

/* Helpers */

const login = (body: unknown) => handler(fakeEvent({ body }) as never);

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.mocked(findUserByEmail).mockResolvedValue({ ...TEST_USER, passwordHash: 'hash:geheim123' });
  });

  it('meldet mit richtigem Passwort an und speichert den Benutzer ohne Hash', async () => {
    const user = await login({ email: ' Ada@Example.com ', password: 'geheim123' });

    expect(findUserByEmail).toHaveBeenCalledWith('ada@example.com');
    expect(user).toEqual(TEST_USER);
    expect(auth.setUserSession).toHaveBeenCalledWith(expect.anything(), { user: TEST_USER });
  });

  it('lehnt ein falsches Passwort mit 401 ab', async () => {
    await expect(login({ email: 'ada@example.com', password: 'falsch' })).rejects.toMatchObject({
      status: 401,
      message: 'E-Mail oder Passwort ist falsch.',
    } satisfies Partial<RouteError>);
    expect(auth.setUserSession).not.toHaveBeenCalled();
  });

  it('meldet eine unbekannte E-Mail genauso wie ein falsches Passwort', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null);

    await expect(login({ email: 'neu@example.com', password: 'egal' })).rejects.toMatchObject({
      status: 401,
      message: 'E-Mail oder Passwort ist falsch.',
    });
  });

  it('antwortet bei ungültigen Eingaben mit 422 und Meldungen je Feld', async () => {
    const error = await login({ email: 'keine-mail', password: '' }).catch((e: RouteError) => e);

    expect(error).toMatchObject({ status: 422 });
    expect(Object.keys((error as RouteError).data?.fieldErrors ?? {})).toEqual(
      expect.arrayContaining(['email', 'password']),
    );
  });
});
