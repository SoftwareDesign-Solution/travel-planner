/**
 * Page Objects – wiederkehrende Elemente der App für die Specs.
 *
 * @remarks
 * Gefunden wird mit Cypress-Bordmitteln über sichtbare Texte und
 * `aria-label`, also so, wie Nutzer die Seite wahrnehmen. Die Namen sind in
 * allen vier E2E-Projekten gleich.
 */

/** Hauptüberschrift der Seite. */
export const getHeading = () => cy.get('h1');

/** Hauptnavigation im Header. */
export const getMainNav = () => cy.get('nav[aria-label="Hauptnavigation"]');

/** Karte eines Reiseziels oder Wishlist-Eintrags anhand des Titels. */
export const getCard = (title: string) => cy.contains('article', title);

/** Alle angezeigten Karten. */
export const getCards = () => cy.get('article');

/** Konto-Menü des angemeldeten Benutzers im Header. */
export const getAccountMenu = (firstName: string, lastName: string) =>
  cy.get(`[aria-label="Konto von ${firstName} ${lastName}"]`);
