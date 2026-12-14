/**
 * Tests für die Registrierungsseite mit der React Testing Library.
 */

/* Imports */
import { screen } from '@testing-library/react';

import { renderWithProviders } from '@/test-utils';

import { RegisterPage } from './RegisterPage';

describe('RegisterPage', () => {
  it('zeigt Meldungen an allen Pflichtfeldern und an der Zustimmung', async () => {
    const { user } = renderWithProviders(<RegisterPage />, { route: '/register' });

    await user.click(screen.getByRole('button', { name: 'Konto erstellen' }));

    expect(await screen.findByText('Bitte gib deinen Vornamen ein.')).toBeVisible();
    expect(screen.getByText('Bitte gib deinen Nachnamen ein.')).toBeVisible();
    expect(screen.getByText('Bitte gib eine gültige E-Mail-Adresse ein.')).toBeVisible();
    expect(screen.getByText('Das Passwort muss mindestens 8 Zeichen lang sein.')).toBeVisible();
    expect(screen.getByText('Bitte akzeptiere die Nutzungsbedingungen.')).toBeVisible();
  });

  it.each([
    ['abc', 'schwach'],
    ['abcdefg1', 'solide'],
    ['abcdefgh1234!', 'stark'],
  ])('bewertet „%s“ als %s', async (password, label) => {
    const { user } = renderWithProviders(<RegisterPage />, { route: '/register' });

    await user.type(screen.getByLabelText('Passwort'), password);

    expect(screen.getByText(label)).toBeVisible();
  });
});
