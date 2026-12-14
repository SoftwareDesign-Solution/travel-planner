import { getAccountMenu, getHeading } from '../support/app.po';

describe('@travel-planner/travel-planner-react-e2e', () => {
  beforeEach(() => cy.visit('/'));

  it('zeigt die Katalogseite als Startseite', () => {
    getHeading().contains('Reiseziele entdecken');
  });
});

describe('Kommandos', () => {
  it('legt einen Benutzer an und meldet ihn per API an', () => {
    cy.createUser().then((user) => {
      cy.login(user);
      cy.visit('/');
      getAccountMenu(user.firstName, user.lastName).should('be.visible');
    });
  });
});
