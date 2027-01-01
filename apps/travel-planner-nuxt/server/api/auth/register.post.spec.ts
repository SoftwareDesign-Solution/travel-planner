/**
 * Tests für POST /api/auth/register.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { createUser } from '../../services/auth.service';
import { auth, fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';
import handler from './register.post';

vi.mock('../../services/auth.service', () => ({ createUser: vi.fn() }));

/* Constants */

const VALID_BODY = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'Ada@Example.com',
  password: 'geheim123',
  acceptTerms: true,
};

/* Helpers */

const register = (body: unknown, event = fakeEvent({ body })) => handler(event as never);

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.mocked(createUser).mockResolvedValue(TEST_USER);
  });

  it('legt das Konto mit gehashtem Passwort an und meldet direkt an (201)', async () => {
    const event = fakeEvent({ body: VALID_BODY });
    const user = await register(VALID_BODY, event);

    expect(event.status).toBe(201);

    expect(createUser).toHaveBeenCalledWith({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      passwordHash: 'hash:geheim123',
    });
    expect(user).toEqual(TEST_USER);
    expect(auth.setUserSession).toHaveBeenCalledWith(expect.anything(), { user: TEST_USER });
  });

  it('antwortet bei vergebener E-Mail mit 409', async () => {
    vi.mocked(createUser).mockResolvedValue(null);

    await expect(register(VALID_BODY)).rejects.toMatchObject({
      status: 409,
      message: 'Für diese E-Mail-Adresse gibt es bereits ein Konto.',
    } satisfies Partial<RouteError>);
    expect(auth.setUserSession).not.toHaveBeenCalled();
  });

  it('verlangt die Zustimmung zu den Nutzungsbedingungen (422)', async () => {
    const error = await register({ ...VALID_BODY, acceptTerms: false }).catch((e: RouteError) => e);

    expect(error).toMatchObject({
      status: 422,
      data: { fieldErrors: { acceptTerms: 'Bitte akzeptiere die Nutzungsbedingungen.' } },
    });
    expect(createUser).not.toHaveBeenCalled();
  });
});
