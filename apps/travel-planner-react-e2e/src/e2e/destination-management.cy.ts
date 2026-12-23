/**
 * Eigene Reiseziele verwalten: über „+ Ziel hinzufügen“ anlegen, im Dialog
 * bearbeiten und mit Rückfrage löschen.
 *
 * @remarks
 * Eigene Einträge sind Wishlist-Einträge ohne Katalog-Bezug (kein `destinationId`,
 * keine Detailseite). Werte aus der Fixture `wishlist-entry.json`. Vorbedingungen
 * entstehen per `cy.createWishlistEntry`, damit jeder Test nur seinen Schritt
 * über die Oberfläche prüft.
 */

/* Imports */
import type { TestUser } from '../support/commands';

import { getCard, getDialog, getHeading } from '../support/app.po';

/* Interfaces / Types */
interface EntryFixture {
  title: string;
  country: string;
  description: string;
  season: string;
  tags: string[];
  price: number;
  duration: number;
  imageUrl: string;
}

/* Functions */

/** Öffnet „+ Ziel hinzufügen“ im Header. */
function openAddDialog() {
  cy.contains('header button', 'Ziel hinzufügen').click();
  getDialog().should('contain', 'Ziel hinzufügen');
}

/** Füllt das Formular im geöffneten Dialog mit den Werten der Fixture. */
function fillEntryForm(entry: EntryFixture) {
  getDialog().within(() => {
    cy.get('input[name="title"]').type(entry.title);
    cy.get('input[name="country"]').type(entry.country);
    cy.get('textarea[name="description"]').type(entry.description);
    cy.contains('label', entry.season).click();
    cy.get('input[name="duration"]').clear();
    cy.get('input[name="duration"]').type(String(entry.duration));
    cy.get('input[name="price"]').clear();
    cy.get('input[name="price"]').type(String(entry.price));
    cy.get('input[name="tags"]').type(entry.tags.join(', '));
    cy.get('input[name="imageUrl"]').type(entry.imageUrl);
  });
}

describe('Eigene Reiseziele verwalten', () => {
  beforeEach(() => {
    cy.fixture<EntryFixture>('wishlist-entry').as('entry');
    cy.createUser().then((user) => {
      cy.wrap(user).as('user');
      cy.login(user);
    });
  });

  describe('Anlegen', () => {
    it('legt ein eigenes Ziel an und zeigt es in der Wishlist', function () {
      const entry = this['entry'] as EntryFixture;

      cy.visit('/destinations');
      openAddDialog();
      fillEntryForm(entry);
      // Dauer über die Voreinstellung „Kurzurlaub“ (4–6 Tage)
      getDialog().contains('button', 'Kurzurlaub').click();
      getDialog().contains('button', 'Zur Wishlist hinzufügen').click();

      getDialog().should('not.exist');
      cy.location('pathname').should('eq', '/wishlist');
      getCard(entry.title)
        .should('contain', entry.country)
        .and('contain', `ab ${entry.price}`)
        .and('contain', '4–6 Tage')
        .and('contain', entry.season);

      // Gespeichert: auch nach dem Neuladen da; eigene Einträge haben keine Detailseite
      cy.reload();
      getCard(entry.title).should('be.visible').find('h3 a').should('not.exist');
    });

    it('prüft die Eingaben vor dem Speichern', () => {
      cy.intercept('POST', '**/wishlist').as('create');
      cy.visit('/destinations');
      openAddDialog();

      getDialog().contains('button', 'Zur Wishlist hinzufügen').click();
      getDialog()
        .should('contain', 'Bitte gib einen Titel ein.')
        .and('contain', 'Bitte gib ein Land ein.')
        .and('contain', 'Die Beschreibung muss mindestens 10 Zeichen lang sein.')
        .and('contain', 'Bitte gib eine gültige Bild-URL ein');

      // Höchstdauer muss länger als die Dauer sein
      getDialog().within(() => {
        cy.get('input[name="duration"]').clear();
        cy.get('input[name="duration"]').type('7');
        cy.get('input[name="durationMax"]').clear();
        cy.get('input[name="durationMax"]').type('5');
      });
      getDialog().contains('button', 'Zur Wishlist hinzufügen').click();
      getDialog().should('contain', 'Die Höchstdauer muss länger als die Dauer sein.');

      cy.get('@create.all').should('have.length', 0);
    });

    it('verwirft den Dialog ohne zu speichern', function () {
      const entry = this['entry'] as EntryFixture;
      cy.intercept('POST', '**/wishlist').as('create');

      cy.visit('/destinations');
      openAddDialog();
      getDialog().find('input[name="title"]').type(entry.title);
      cy.get('[aria-label="Dialog schließen"]').click();

      getDialog().should('not.exist');
      cy.get('@create.all').should('have.length', 0);

      // Neu geöffnet startet das Formular leer
      openAddDialog();
      getDialog().find('input[name="title"]').should('have.value', '');
    });
  });

  describe('Bearbeiten', () => {
    it('ändert Werte im Dialog und entfernt eine geleerte Höchstdauer', function () {
      const entry = this['entry'] as EntryFixture;
      const user = this['user'] as TestUser;

      cy.createWishlistEntry(user, { durationMax: 6 });
      cy.visit('/wishlist');
      getCard(entry.title).should('contain', '4–6 Tage');

      cy.get(`[aria-label="${entry.title} bearbeiten"]`).click();
      getDialog().should('contain', 'Eintrag bearbeiten');
      getDialog().within(() => {
        cy.get('input[name="title"]').should('have.value', entry.title);
        cy.get('input[name="price"]').clear();
        cy.get('input[name="price"]').type('520');
        cy.get('input[name="durationMax"]').should('have.value', '6');
        cy.get('input[name="durationMax"]').clear();
        cy.contains('button', 'Änderungen speichern').click();
      });

      getDialog().should('not.exist');
      getCard(entry.title).should('contain', 'ab 520').and('contain', '4 Tage');

      // Gespeichert (PUT ersetzt den Eintrag, die Höchstdauer ist wirklich weg)
      cy.reload();
      getCard(entry.title)
        .should('contain', 'ab 520')
        .and('contain', '4 Tage')
        .and('not.contain', '4–6 Tage');
    });
  });

  describe('Löschen', () => {
    it('löscht ein eigenes Ziel nach der Rückfrage', function () {
      const entry = this['entry'] as EntryFixture;
      const user = this['user'] as TestUser;

      cy.createWishlistEntry(user);
      cy.visit('/wishlist');
      getHeading().should('contain', 'Meine Wishlist');

      cy.get(`[aria-label="${entry.title} löschen"]`).click();
      cy.get(`[aria-label="${entry.title} entfernen?"]`).contains('button', 'Entfernen').click();

      cy.contains('Deine Wishlist ist noch leer').should('be.visible');
      cy.reload();
      cy.contains('Deine Wishlist ist noch leer').should('be.visible');
    });
  });
});
