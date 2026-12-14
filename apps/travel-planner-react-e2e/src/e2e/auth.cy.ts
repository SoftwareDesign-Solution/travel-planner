/**
 * Registrierung, Login und Abmelden über die Formulare der App.
 *
 * @remarks
 * Jeder Test arbeitet mit einem eigenen Benutzer (`cy.createUser`) bzw. einer
 * eindeutigen E-Mail. Die Specs sind in allen vier E2E-Projekten gleich; nur
 * der Ort der Sitzung (`SESSION_STORAGE_KEY`) kommt aus dem jeweiligen Projekt.
 */

/* Imports */
import type { NewUser } from '../support/commands';

import { getAccountMenu, getHeading } from '../support/app.po';
import { SESSION_STORAGE_KEY } from '../support/constants';

/* Functions */

/** Füllt das Login-Formular der aktuellen Seite aus und schickt es ab. */
function submitLoginForm(email: string, password: string, remember = false) {
  cy.get('input[name="email"]').type(email);
  cy.get('input[name="password"]').type(password, { log: false });
  if (remember) cy.contains('label', 'Angemeldet bleiben').find('input').check();
  cy.get('form').contains('button', 'Anmelden').click();
}

/** Gespeicherte Sitzung im localStorage bzw. sessionStorage der App. */
function getStoredSession(storage: 'localStorage' | 'sessionStorage') {
  return cy.window().its(storage).invoke('getItem', SESSION_STORAGE_KEY);
}

describe('Registrierung und Login', () => {
  describe('Registrierung', () => {
    beforeEach(() => {
      cy.visit('/register');
    });

    it('legt ein Konto an und meldet direkt an', () => {
      cy.fixture<{ newUser: Omit<NewUser, 'email'> }>('users').then(({ newUser }) => {
        const email = `e2e-register-${Date.now()}@example.com`;

        getHeading().should('contain', 'Konto erstellen');
        cy.get('input[name="firstName"]').type(newUser.firstName);
        cy.get('input[name="lastName"]').type(newUser.lastName);
        cy.get('input[name="email"]').type(email);
        cy.get('input[name="password"]').type(newUser.password, { log: false });
        cy.contains('label', 'Nutzungsbedingungen').find('input').check();
        cy.get('form').contains('button', 'Konto erstellen').click();

        cy.location('pathname').should('eq', '/destinations');
        getAccountMenu(newUser.firstName, newUser.lastName).should('be.visible');
      });
    });

    it('prüft die Pflichtfelder vor dem Absenden', () => {
      cy.get('form').contains('button', 'Konto erstellen').click();

      cy.contains('Bitte akzeptiere die Nutzungsbedingungen.').should('be.visible');
      cy.get('input[aria-invalid="true"]').should('have.length.at.least', 4);
      cy.location('pathname').should('eq', '/register');
    });

    it('meldet eine bereits registrierte E-Mail-Adresse', () => {
      cy.createUser().then((user) => {
        cy.get('input[name="firstName"]').type(user.firstName);
        cy.get('input[name="lastName"]').type(user.lastName);
        cy.get('input[name="email"]').type(user.email);
        cy.get('input[name="password"]').type(user.password, { log: false });
        cy.contains('label', 'Nutzungsbedingungen').find('input').check();
        cy.get('form').contains('button', 'Konto erstellen').click();

        cy.contains('Für diese E-Mail-Adresse gibt es bereits ein Konto.').should('be.visible');
        cy.location('pathname').should('eq', '/register');
      });
    });
  });

  describe('Login', () => {
    it('meldet an und speichert die Sitzung nur für den Tab', () => {
      cy.createUser().then((user) => {
        cy.loginViaUi(user.email, user.password);

        cy.location('pathname').should('eq', '/destinations');
        getAccountMenu(user.firstName, user.lastName).should('be.visible');
        getStoredSession('sessionStorage').should('be.a', 'string');
        getStoredSession('localStorage').should('be.null');
      });
    });

    it('bleibt mit „Angemeldet bleiben“ auch nach dem Neuladen angemeldet', () => {
      cy.createUser().then((user) => {
        cy.visit('/login');
        submitLoginForm(user.email, user.password, true);

        getAccountMenu(user.firstName, user.lastName).should('be.visible');
        getStoredSession('localStorage').should('be.a', 'string');

        cy.reload();
        getAccountMenu(user.firstName, user.lastName).should('be.visible');
      });
    });

    it('meldet ein falsches Passwort', () => {
      cy.createUser().then((user) => {
        cy.visit('/login');
        submitLoginForm(user.email, 'falsches-passwort');

        cy.contains('E-Mail oder Passwort ist falsch.').should('be.visible');
        cy.location('pathname').should('eq', '/login');
      });
    });

    it('führt nach dem Login zur geschützten Seite zurück', () => {
      cy.createUser().then((user) => {
        cy.visit('/wishlist');
        cy.location('pathname').should('eq', '/login');

        submitLoginForm(user.email, user.password);

        cy.location('pathname').should('eq', '/wishlist');
        getHeading().should('contain', 'Meine Wishlist');
      });
    });

    it('führt nach „Zur Wishlist“ auf der Detailseite dorthin zurück', () => {
      cy.fixture<{ lissabon: { slug: string; title: string } }>('catalog').then(({ lissabon }) => {
        cy.createUser().then((user) => {
          cy.visit(`/destinations/${lissabon.slug}`);
          cy.get(`[aria-label="${lissabon.title} zur Wishlist hinzufügen"]`).click();
          cy.location('pathname').should('eq', '/login');

          submitLoginForm(user.email, user.password);

          cy.location('pathname').should('eq', `/destinations/${lissabon.slug}`);
          getAccountMenu(user.firstName, user.lastName).should('be.visible');
        });
      });
    });
  });

  describe('Abmelden', () => {
    it('beendet die Sitzung über das Konto-Menü', () => {
      cy.createUser().then((user) => {
        cy.login(user);
        cy.visit('/wishlist');
        getHeading().should('contain', 'Meine Wishlist');

        getAccountMenu(user.firstName, user.lastName).click();
        cy.contains('button', 'Abmelden').click();

        cy.location('pathname').should('eq', '/destinations');
        getAccountMenu(user.firstName, user.lastName).should('not.exist');
        getStoredSession('sessionStorage').should('be.null');

        // Geschützte Seiten sind danach wieder gesperrt
        cy.visit('/wishlist');
        cy.location('pathname').should('eq', '/login');
      });
    });
  });
});
