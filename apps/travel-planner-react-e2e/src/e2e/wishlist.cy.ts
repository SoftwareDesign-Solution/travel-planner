/**
 * Persönliche Wishlist: Reiseziele aus dem Katalog merken, ansehen und entfernen.
 *
 * @remarks
 * Jeder Test hat einen eigenen, per API angemeldeten Benutzer. Vorbedingungen
 * (schon gemerkte Ziele) entstehen per `cy.addToWishlist`, damit jeder Test nur
 * den Schritt über die Oberfläche prüft, um den es geht. Eigene Einträge
 * (anlegen, bearbeiten) folgen im Punkt „Destination-CRUD“.
 */

/* Imports */
import type { TestUser } from '../support/commands';

import {
  getAccountMenu,
  getCard,
  getCards,
  getHeading,
  getMainNav,
  getSearchField,
} from '../support/app.po';

/* Interfaces / Types */
interface Catalog {
  lissabon: { id: number; slug: string; title: string };
  cheapest: { id: number; slug: string; title: string };
}

/* Functions */

/** Button „+ Zur Wishlist“ einer Karte bzw. der Detailseite. */
function getAddButton(title: string) {
  return cy.get(`[aria-label="${title} zur Wishlist hinzufügen"]`);
}

describe('Wishlist-Ablauf', () => {
  beforeEach(() => {
    cy.fixture<Catalog>('catalog').as('catalog');
    cy.createUser().then((user) => {
      cy.wrap(user).as('user');
      cy.login(user);
    });
  });

  it('zeigt eine leere Wishlist mit Weg in den Katalog', () => {
    cy.visit('/wishlist');

    getHeading().should('contain', 'Meine Wishlist');
    cy.contains('Deine Wishlist ist noch leer').should('be.visible');
    cy.contains('a', 'Ziele entdecken').click();
    cy.location('pathname').should('eq', '/destinations');
  });

  it('merkt ein Reiseziel im Katalog und zeigt es in der Wishlist', function () {
    const { lissabon } = this['catalog'] as Catalog;

    cy.visit('/destinations');
    getAddButton(lissabon.title).should('be.enabled').click();
    getCard(lissabon.title).should('contain', 'In deiner Wishlist');

    // Gespeichert, nicht nur im Store: auch nach dem Neuladen gemerkt
    cy.reload();
    getCard(lissabon.title).should('contain', 'In deiner Wishlist');

    getMainNav().contains('a', 'Meine Wishlist').click();
    cy.location('pathname').should('eq', '/wishlist');
    getCards().should('have.length', 1);
    getCard(lissabon.title).should('be.visible');
  });

  it('merkt ein Reiseziel auf der Detailseite', function () {
    const { cheapest } = this['catalog'] as Catalog;

    cy.visit(`/destinations/${cheapest.slug}`);
    getAddButton(cheapest.title).should('be.enabled').click();
    cy.contains('button', 'In deiner Wishlist').should('be.disabled');

    cy.visit('/wishlist');
    getCard(cheapest.title).should('be.visible');
  });

  it('öffnet aus der Wishlist die Detailseite des Reiseziels', function () {
    const { lissabon } = this['catalog'] as Catalog;
    const user = this['user'] as TestUser;

    cy.addToWishlist(user, lissabon.id);
    cy.visit('/wishlist');
    getCard(lissabon.title).find('h3 button').click();

    cy.location('pathname').should('eq', `/destinations/${lissabon.slug}`);
    cy.contains('button', 'In deiner Wishlist').should('be.visible');
  });

  it('durchsucht die Wishlist', function () {
    const { lissabon, cheapest } = this['catalog'] as Catalog;
    const user = this['user'] as TestUser;

    cy.addToWishlist(user, lissabon.id);
    cy.addToWishlist(user, cheapest.id);
    cy.visit('/wishlist');
    getCards().should('have.length', 2);

    getSearchField().type(cheapest.title);
    getCards().should('have.length', 1);
    getCard(cheapest.title).should('be.visible');
  });

  it('entfernt einen Eintrag erst nach der Rückfrage', function () {
    const { lissabon } = this['catalog'] as Catalog;
    const user = this['user'] as TestUser;

    cy.addToWishlist(user, lissabon.id);
    cy.visit('/wishlist');

    // Abbrechen lässt den Eintrag stehen
    cy.get(`[aria-label="${lissabon.title} löschen"]`).click();
    cy.get(`[aria-label="${lissabon.title} entfernen?"]`).within(() => {
      cy.contains('button', 'Abbrechen').should('have.focus').click();
    });
    getCard(lissabon.title).should('be.visible');

    cy.get(`[aria-label="${lissabon.title} löschen"]`).click();
    cy.get(`[aria-label="${lissabon.title} entfernen?"]`).contains('button', 'Entfernen').click();

    cy.contains('Deine Wishlist ist noch leer').should('be.visible');
    cy.reload();
    cy.contains('Deine Wishlist ist noch leer').should('be.visible');

    // Im Katalog ist das Ziel wieder frei
    cy.visit('/destinations');
    getAddButton(lissabon.title).should('be.enabled');
  });

  it('zeigt nach einem Benutzerwechsel nur die eigene Wishlist', function () {
    const { lissabon } = this['catalog'] as Catalog;
    const user = this['user'] as TestUser;

    cy.addToWishlist(user, lissabon.id);
    cy.visit('/wishlist');
    getCard(lissabon.title).should('be.visible');

    // Abmelden und als anderer Benutzer im selben Tab anmelden
    getAccountMenu(user.firstName, user.lastName).click();
    cy.contains('button', 'Abmelden').click();

    // Alles ohne Neuladen (kein cy.visit): Der Store darf keine Einträge des
    // Vorgängers behalten (Reset über `sessionEnded`)
    cy.createUser({ firstName: 'Max' }).then((other) => {
      cy.get('header a[href="/login"]').filter(':visible').first().click();
      cy.get('input[name="email"]').type(other.email);
      cy.get('input[name="password"]').type(other.password, { log: false });
      cy.get('form').contains('button', 'Anmelden').click();
      getAccountMenu(other.firstName, other.lastName).should('be.visible');

      getMainNav().contains('a', 'Meine Wishlist').click();
      cy.contains('Deine Wishlist ist noch leer').should('be.visible');

      getMainNav().contains('a', 'Ziele entdecken').click();
      getAddButton(lissabon.title).should('be.enabled');
    });
  });
});
