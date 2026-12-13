import { getHeading } from '../support/app.po';

describe('@travel-planner/travel-planner-react-e2e', () => {
  beforeEach(() => cy.visit('/'));

  it('zeigt die Katalogseite als Startseite', () => {
    getHeading().contains('Reiseziele entdecken');
  });
});
