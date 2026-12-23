/**
 * Reiseplanung: Reisen zu Wishlist-Zielen anlegen, prüfen, bearbeiten und löschen.
 *
 * @remarks
 * Jeder Test hat einen eigenen, per API angemeldeten Benutzer. Ziele in der
 * Wishlist und schon geplante Reisen entstehen per API (`cy.addToWishlist`,
 * `cy.createTrip`), damit jeder Test nur seinen Schritt über die Oberfläche prüft.
 * Daten liegen relativ zum heutigen Tag, damit die Tests an jedem Tag gleich laufen.
 */

/* Imports */
import type { TestUser, WishlistEntry } from '../support/commands';

import { getCard, getDialog, getField, getHeading, getMainNav } from '../support/app.po';

/* Interfaces / Types */
interface Catalog {
  lissabon: { id: number; slug: string; title: string };
}

/* Functions */

/** Datum in `days` Tagen als `JJJJ-MM-TT` (lokaler Kalendertag). */
function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

describe('Reiseplanung', () => {
  it('leitet ohne Anmeldung von /trips zum Login um', () => {
    cy.visit('/trips');

    cy.location('pathname').should('eq', '/login');
  });

  describe('angemeldet', () => {
    beforeEach(() => {
      cy.fixture<Catalog>('catalog').then(({ lissabon }) => {
        cy.createUser().then((user) => {
          cy.wrap(user).as('user');
          cy.login(user);
          cy.addToWishlist(user, lissabon.id).as('entry');
        });
      });
    });

    it('zeigt ohne Reisen den Leerzustand mit Weg zur Wishlist', () => {
      cy.visit('/destinations');
      getMainNav().contains('a', 'Meine Reisen').click();

      getHeading().should('contain', 'Meine Reisen');
      cy.contains('Noch keine Reise geplant').should('be.visible');
      cy.contains('a', 'Zur Wishlist').click();
      cy.location('pathname').should('eq', '/wishlist');
    });

    it('plant eine Reise aus der Wishlist und prüft die Daten vorher', () => {
      cy.visit('/wishlist');
      cy.get('[aria-label="Reise planen: Lissabon"]').click();

      getDialog().within(() => {
        cy.contains('Lissabon').should('be.visible');

        // Start in der Vergangenheit, Ende vor dem Start
        getField('Startdatum').type(inDays(-3));
        getField('Enddatum').type(inDays(-5));
        cy.contains('button', 'Reise speichern').click();
        cy.contains('Das Startdatum liegt in der Vergangenheit.').should('be.visible');
        cy.contains('Das Enddatum muss nach dem Startdatum liegen.').should('be.visible');

        getField('Startdatum').clear().type(inDays(30));
        getField('Enddatum').clear().type(inDays(35));
        cy.contains('5 Nächte · passt zur empfohlenen Dauer').should('be.visible');
        getField('Notizen').type('Tram 28 früh fahren');
        cy.contains('button', 'Reise speichern').click();
      });

      cy.get('dialog[open]').should('not.exist');
      getCard('Lissabon').should('contain', 'Geplant:').contains('a', 'Zur Reise').click();

      cy.location('pathname').should('eq', '/trips');
      getCard('Lissabon')
        .should('contain', '5 Nächte')
        .and('contain', 'in 30 Tagen')
        .and('contain', 'Tram 28 früh fahren');
      // Gespeichert, nicht nur im Store
      cy.reload();
      getCard('Lissabon').should('contain', 'Tram 28 früh fahren');
    });

    it('bearbeitet eine laufende Reise, ohne das Startdatum zu beanstanden', function () {
      const user = this['user'] as TestUser;
      const entry = this['entry'] as WishlistEntry;
      cy.createTrip(user, entry, { startDate: inDays(-1), endDate: inDays(3) });

      cy.visit('/trips');
      getCard('Lissabon').should('contain', 'läuft gerade');
      cy.get('[aria-label="Reise nach Lissabon bearbeiten"]').click();

      getDialog().within(() => {
        getField('Enddatum').clear().type(inDays(4));
        cy.contains('button', 'Reise speichern').click();
      });

      cy.get('dialog[open]').should('not.exist');
      getCard('Lissabon').should('contain', '5 Nächte');
    });

    it('löscht eine Reise nach der Rückfrage, das Ziel bleibt in der Wishlist', function () {
      const user = this['user'] as TestUser;
      const entry = this['entry'] as WishlistEntry;
      cy.createTrip(user, entry, { startDate: inDays(10), endDate: inDays(12) });

      cy.visit('/trips');
      cy.get('[aria-label="Reise nach Lissabon löschen"]').click();
      cy.get('[aria-label="Reise nach Lissabon entfernen?"]').within(() => {
        cy.contains('Das Ziel bleibt in deiner Wishlist.').should('be.visible');
        cy.contains('button', 'Entfernen').click();
      });

      cy.contains('Noch keine Reise geplant').should('be.visible');
      cy.visit('/wishlist');
      getCard('Lissabon').should('be.visible').and('not.contain', 'Geplant:');
    });

    it('verhindert das Löschen eines Wishlist-Ziels mit geplanter Reise', function () {
      const user = this['user'] as TestUser;
      const entry = this['entry'] as WishlistEntry;
      cy.createTrip(user, entry, { startDate: inDays(10), endDate: inDays(12) });

      cy.visit('/wishlist');
      cy.get('[aria-label="Lissabon löschen"]').click();
      cy.contains('button', 'Entfernen').click();

      getCard('Lissabon').should('contain', 'Für dieses Ziel sind noch Reisen geplant.');
      cy.reload();
      getCard('Lissabon').should('be.visible');
    });
  });
});
