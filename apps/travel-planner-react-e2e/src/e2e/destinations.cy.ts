/**
 * Öffentliche Destination-Ansicht: Katalog, Suche, Filter, Sortierung und
 * Detailseite – alles ohne Anmeldung.
 *
 * @remarks
 * Erwartete Werte stammen aus den Startdaten der Mock-API (Fixture
 * `catalog.json`). Die Specs sind in allen vier E2E-Projekten gleich.
 */

/* Imports */
import {
  getCard,
  getCards,
  getField,
  getHeading,
  getSearchField,
  getSortDirectionToggle,
} from '../support/app.po';

/* Interfaces / Types */
interface Catalog {
  total: number;
  lissabon: { id: number; slug: string; title: string; country: string; price: number };
  cheapest: { title: string };
  mostExpensive: { title: string };
  bySeason: Record<string, number>;
  byTag: Record<string, number>;
}

describe('Öffentliche Destination-Ansicht', () => {
  beforeEach(() => {
    cy.fixture<Catalog>('catalog').as('catalog');
  });

  describe('Katalog', () => {
    beforeEach(() => {
      cy.visit('/');
    });

    it('leitet die Startseite auf den Katalog und zeigt alle Reiseziele', function () {
      const { total, lissabon } = this['catalog'] as Catalog;

      cy.location('pathname').should('eq', '/destinations');
      getHeading().should('contain', 'Reiseziele entdecken');
      getCards().should('have.length', total);
      getCard(lissabon.title)
        .should('contain', lissabon.country)
        .and('contain', `ab ${lissabon.price}`);
    });

    it('findet Reiseziele über die Suche', function () {
      const { lissabon } = this['catalog'] as Catalog;

      getSearchField().type(lissabon.title);

      getCards().should('have.length', 1);
      getCard(lissabon.title).should('be.visible');
    });

    it('filtert nach Saison', function () {
      const { bySeason } = this['catalog'] as Catalog;

      getField('Saison').select('Sommer');

      getCards()
        .should('have.length', bySeason['Sommer'])
        .each((card) => cy.wrap(card).should('contain', 'Sommer'));
    });

    it('filtert nach Tag und setzt die Filter zurück', function () {
      const { total, byTag } = this['catalog'] as Catalog;

      cy.get('[aria-label="Nach Tags filtern"]').contains('button', 'Städtereise').click();

      getCards()
        .should('have.length', byTag['Städtereise'])
        .each((card) => cy.wrap(card).should('contain', 'Städtereise'));

      cy.contains('button', 'Filter zurücksetzen').click();
      getCards().should('have.length', total);
    });

    it('sortiert nach Preis in beide Richtungen', function () {
      const { cheapest, mostExpensive } = this['catalog'] as Catalog;

      getField('Sortieren nach').select('price');
      getCards().first().should('contain', cheapest.title);

      getSortDirectionToggle().click();
      getCards().first().should('contain', mostExpensive.title);
    });

    it('zeigt ohne Treffer einen Hinweis und setzt die Suche zurück', function () {
      const { total } = this['catalog'] as Catalog;

      getSearchField().type('Atlantis');

      getCards().should('not.exist');
      cy.contains('Keine passenden Reiseziele').should('be.visible');

      // Leerzustand und Filterleiste bieten beide „Filter zurücksetzen“ an
      cy.contains('button', 'Filter zurücksetzen').click();
      getCards().should('have.length', total);
      getSearchField().should('have.value', '');
    });
  });

  describe('Detailseite', () => {
    it('öffnet ein Reiseziel aus dem Katalog und kehrt zurück', function () {
      const { lissabon } = this['catalog'] as Catalog;

      cy.visit('/destinations');
      getCard(lissabon.title).find('h3 button').click();

      cy.location('pathname').should('eq', `/destinations/${lissabon.slug}`);
      getHeading().should('contain', `${lissabon.title}, ${lissabon.country}`);
      cy.contains('h2', 'Beste Reisezeit').should('be.visible');
      cy.contains('h2', 'Höhepunkte').should('be.visible');
      cy.contains(`ab ${lissabon.price}`).should('be.visible');

      cy.contains('a', 'Alle Reiseziele').click();
      cy.location('pathname').should('eq', '/destinations');
    });

    it('lädt die Detailseite auch per direktem Aufruf', function () {
      const { lissabon } = this['catalog'] as Catalog;

      cy.visit(`/destinations/${lissabon.slug}`);

      getHeading().should('contain', lissabon.title);
    });

    it('wechselt über „Ähnliche Ziele“ zu einem anderen Reiseziel', function () {
      const { lissabon } = this['catalog'] as Catalog;

      cy.visit(`/destinations/${lissabon.slug}`);
      cy.contains('h2', 'Ähnliche Ziele').next().find('a').first().click();

      cy.location('pathname')
        .should('match', /^\/destinations\/[a-z0-9-]+$/)
        .and('not.eq', `/destinations/${lissabon.slug}`);
      getHeading().should('not.contain', lissabon.title);
    });

    it('meldet ein unbekanntes Reiseziel', () => {
      cy.visit('/destinations/atlantis-xx');

      cy.contains('Reiseziel nicht gefunden').should('be.visible');
    });
  });

  describe('Gäste', () => {
    it('schickt „Zur Wishlist“ aus dem Katalog zum Login', function () {
      const { lissabon } = this['catalog'] as Catalog;

      cy.visit('/destinations');
      cy.get(`[aria-label="${lissabon.title} zur Wishlist hinzufügen"]`).click();

      cy.location('pathname').should('eq', '/login');
    });

    it('schickt „Zur Wishlist“ auf der Detailseite zum Login', function () {
      const { lissabon } = this['catalog'] as Catalog;

      cy.visit(`/destinations/${lissabon.slug}`);
      cy.contains('Nicht angemeldet').should('be.visible');
      cy.get(`[aria-label="${lissabon.title} zur Wishlist hinzufügen"]`).click();

      cy.location('pathname').should('eq', '/login');
    });

    it('leitet die Wishlist-Seite zum Login um', () => {
      cy.visit('/wishlist');

      cy.location('pathname').should('eq', '/login');
    });
  });
});
