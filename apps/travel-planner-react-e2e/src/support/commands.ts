/**
 * Eigene Cypress-Kommandos für die React-App.
 *
 * @remarks
 * Alle vier E2E-Projekte bieten dieselben Kommandos mit denselben Namen und
 * Signaturen an; nur die Umsetzung kann je App abweichen (z. B. wo die Sitzung
 * gespeichert wird). So bleiben die Specs der vier Projekte gleich.
 *
 * Testdaten entstehen über die Mock-API (json-server-auth): Jeder Test legt mit
 * `cy.createUser()` einen eigenen Benutzer mit eindeutiger E-Mail an. Damit
 * beeinflussen sich Tests nicht gegenseitig, und nichts muss zurückgesetzt werden.
 * Die URL der Mock-API steht in `cypress.config.ts` unter `expose.apiUrl`.
 *
 * Elemente werden mit Cypress-Bordmitteln gefunden (`cy.contains`,
 * Attribut-Selektoren wie `[aria-label="…"]`).
 *
 * @see https://on.cypress.io/custom-commands
 */

/* Imports */
import { SESSION_STORAGE_KEY } from './constants';

/* Interfaces / Types */

/** Benutzerdaten für die Registrierung (Fixture `users.json`). */
export interface NewUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

/** Angelegter Benutzer mit Klartext-Passwort für den Login im Test. */
export interface TestUser extends NewUser {
  id: number;
}

/** Wishlist-Eintrag, wie ihn die Mock-API speichert. */
export interface WishlistEntry {
  id: number;
  userId: number;
  destinationId?: number;
  slug?: string;
  title: string;
  country: string;
  [key: string]: unknown;
}

/** Geplante Reise, wie sie die Mock-API speichert. */
export interface TripEntry {
  id: number;
  userId: number;
  wishlistId: number;
  title: string;
  startDate: string;
  endDate: string;
  notes?: string;
  [key: string]: unknown;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /**
       * Registriert per API einen neuen Benutzer mit eindeutiger E-Mail.
       *
       * @param overrides - Abweichende Felder, z. B. ein anderer Vorname
       * @returns Benutzer samt Passwort
       */
      createUser(overrides?: Partial<NewUser>): Chainable<TestUser>;

      /**
       * Meldet per API an und legt die Sitzung so ab, wie die App es tut.
       * Die Sitzung wird mit `cy.session` zwischen Tests wiederverwendet.
       *
       * @param user - Benutzer aus `cy.createUser()`
       * @param options - `remember: true` speichert wie „Angemeldet bleiben“ im localStorage
       */
      login(user: TestUser, options?: { remember?: boolean }): Chainable<void>;

      /**
       * Meldet über das Login-Formular an (für Tests des Logins selbst).
       */
      loginViaUi(email: string, password: string): Chainable<void>;

      /**
       * Merkt ein Reiseziel aus dem Katalog per API in der Wishlist des Benutzers.
       *
       * @param user - Besitzer des Eintrags
       * @param destinationId - ID im Katalog, z. B. aus `catalog.json`
       */
      addToWishlist(user: TestUser, destinationId: number): Chainable<WishlistEntry>;

      /**
       * Legt per API einen eigenen Wishlist-Eintrag an (Fixture `wishlist-entry.json`).
       *
       * @param user - Besitzer des Eintrags
       * @param overrides - Abweichende Felder, z. B. ein anderer Titel
       */
      createWishlistEntry(
        user: TestUser,
        overrides?: Partial<WishlistEntry>,
      ): Chainable<WishlistEntry>;

      /**
       * Plant per API eine Reise zu einem Wishlist-Eintrag (Kopie der Kartendaten wie in der App).
       *
       * @param user - Besitzer der Reise
       * @param entry - Wishlist-Eintrag aus `cy.addToWishlist` bzw. `cy.createWishlistEntry`
       * @param dates - Start, Ende und optional Notizen
       */
      createTrip(
        user: TestUser,
        entry: WishlistEntry,
        dates: Pick<TripEntry, 'startDate' | 'endDate' | 'notes'>,
      ): Chainable<TripEntry>;
    }
  }
}

/* Functions */

/** Basis-URL der Mock-API aus `cypress.config.ts`. */
function apiUrl(path: string): string {
  return `${Cypress.expose('apiUrl') as string}${path}`;
}

/** Header mit dem Token des Benutzers für geschützte Endpunkte. */
function authHeader(accessToken: string) {
  return { Authorization: `Bearer ${accessToken}` };
}

/** Ablaufzeit (`exp`) aus dem JWT in Millisekunden, wie die App sie speichert. */
function readExpiresAt(accessToken: string): number {
  const payload = accessToken.split('.')[1] ?? '';
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
  const { exp } = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))) as {
    exp: number;
  };
  return exp * 1000;
}

/** Meldet per API an und liefert das Token. */
function requestToken(user: TestUser) {
  return cy
    .request('POST', apiUrl('/login'), { email: user.email, password: user.password })
    .its('body.accessToken')
    .then((token) => token as string);
}

/* Commands */

Cypress.Commands.add('createUser', (overrides: Partial<NewUser> = {}) => {
  return cy.fixture<{ newUser: Omit<NewUser, 'email'> }>('users').then(({ newUser }) => {
    const email = `e2e-${Date.now()}-${Cypress._.random(1e6)}@example.com`;
    const values: NewUser = { ...newUser, email, ...overrides };

    return cy
      .request('POST', apiUrl('/register'), values)
      .its('body.user')
      .then((user: { id: number }): TestUser => ({ ...values, id: user.id }));
  });
});

Cypress.Commands.add('login', (user: TestUser, { remember = false } = {}) => {
  cy.session([user.email, remember], () => {
    requestToken(user).then((accessToken) => {
      const { id, firstName, lastName, email } = user;
      const session = {
        accessToken,
        user: { id, firstName, lastName, email },
        expiresAt: readExpiresAt(accessToken),
      };
      // Gleiche Ablage wie die App: „Angemeldet bleiben“ → localStorage, sonst sessionStorage
      (remember ? localStorage : sessionStorage).setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(session),
      );
    });
  });
});

Cypress.Commands.add('loginViaUi', (email: string, password: string) => {
  cy.visit('/login');
  cy.get('input[name="email"]').type(email);
  // Passwort nicht im Command Log anzeigen
  cy.get('input[name="password"]').type(password, { log: false });
  cy.get('form').contains('button', 'Anmelden').click();
});

Cypress.Commands.add('addToWishlist', (user: TestUser, destinationId: number) => {
  // Kopie des Katalog-Eintrags wie in der App (`toWishlistEntry`)
  return cy
    .request(apiUrl(`/destinations/${destinationId}`))
    .its('body')
    .then(({ id, ...copy }: { id: number }) =>
      requestToken(user).then((accessToken) =>
        cy
          .request({
            method: 'POST',
            url: apiUrl('/wishlist'),
            headers: authHeader(accessToken),
            body: { ...copy, destinationId: id, userId: user.id },
          })
          .its('body'),
      ),
    );
});

Cypress.Commands.add(
  'createWishlistEntry',
  (user: TestUser, overrides: Partial<WishlistEntry> = {}) => {
    return cy.fixture<Omit<WishlistEntry, 'id' | 'userId'>>('wishlist-entry').then((entry) =>
      requestToken(user).then((accessToken) =>
        cy
          .request({
            method: 'POST',
            url: apiUrl('/wishlist'),
            headers: authHeader(accessToken),
            body: { ...entry, ...overrides, userId: user.id },
          })
          .its('body'),
      ),
    );
  },
);

Cypress.Commands.add(
  'createTrip',
  (
    user: TestUser,
    entry: WishlistEntry,
    dates: Pick<TripEntry, 'startDate' | 'endDate' | 'notes'>,
  ) => {
    // Flaches Modell wie `toTrip` in der App: Kartendaten des Eintrags kopieren
    const { id, title, country, tags, imageUrl, price, duration, durationMax } = entry;
    return requestToken(user).then((accessToken) =>
      cy
        .request({
          method: 'POST',
          url: apiUrl('/trips'),
          headers: authHeader(accessToken),
          body: {
            userId: user.id,
            wishlistId: id,
            title,
            country,
            tags,
            imageUrl,
            price,
            duration,
            durationMax,
            ...dates,
          },
        })
        .its('body'),
    );
  },
);
