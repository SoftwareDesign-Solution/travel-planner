import { getHeading } from '../support/app.po';

describe('@travel-planner/travel-planner-react-e2e', () => {
  beforeEach(() => cy.visit('/'));

  it('zeigt den Projektnamen auf der Startseite', () => {
    getHeading().contains('travel-planner-react');
  });
});
