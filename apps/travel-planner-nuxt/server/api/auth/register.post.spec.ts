/**
 * Tests für POST /api/auth/register.
 */

/* Imports */
import { auth, fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';

import { createUser } from '../../services/auth.service';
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

const register = (body: unknown) => handler(fakeEvent({ body }) as never);

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.mocked(createUser).mockResolvedValue(TEST_USER);
  });

  it('legt das Konto mit gehashtem Passwort an und meldet direkt an', async () => {
    const user = await register(VALID_BODY);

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
      statusCode: 409,
      statusMessage: 'Für diese E-Mail-Adresse gibt es bereits ein Konto.',
    } satisfies Partial<RouteError>);
    expect(auth.setUserSession).not.toHaveBeenCalled();
  });

  it('verlangt die Zustimmung zu den Nutzungsbedingungen (422)', async () => {
    const error = await register({ ...VALID_BODY, acceptTerms: false }).catch((e: RouteError) => e);

    expect(error).toMatchObject({
      statusCode: 422,
      data: { fieldErrors: { acceptTerms: 'Bitte akzeptiere die Nutzungsbedingungen.' } },
    });
    expect(createUser).not.toHaveBeenCalled();
  });
});
