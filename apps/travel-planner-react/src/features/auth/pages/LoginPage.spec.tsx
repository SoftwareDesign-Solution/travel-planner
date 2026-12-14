/**
 * Tests für die Login-Seite mit der React Testing Library.
 */

/* Imports */
import { screen } from '@testing-library/react';

import { apiClient } from '@/services/api-client';
import { renderWithProviders } from '@/test-utils';

import { LoginPage } from './LoginPage';

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('zeigt Meldungen bei leerem Formular und schickt keine Anfrage', async () => {
    const post = vi.spyOn(apiClient, 'post');
    const { user } = renderWithProviders(<LoginPage />, { route: '/login' });

    await user.click(screen.getByRole('button', { name: 'Anmelden' }));

    expect(await screen.findByText('Bitte gib eine gültige E-Mail-Adresse ein.')).toBeVisible();
    expect(screen.getByText('Bitte gib dein Passwort ein.')).toBeVisible();
    expect(post).not.toHaveBeenCalled();
  });

  it('zeigt die Fehlermeldung des Servers bei falschen Zugangsdaten', async () => {
    const { ApiError } = await import('@/services/api-client');
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      new ApiError('E-Mail oder Passwort ist falsch.', 400),
    );
    const { user } = renderWithProviders(<LoginPage />, { route: '/login' });

    await user.type(screen.getByLabelText('E-Mail'), 'ada@example.com');
    await user.type(screen.getByLabelText('Passwort'), 'falsch');
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('E-Mail oder Passwort ist falsch.');
  });

  it('meldet bei richtigen Zugangsdaten an', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        accessToken: 'token',
        user: { id: 7, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' },
      },
    });
    const { store, user } = renderWithProviders(<LoginPage />, { route: '/login' });

    await user.type(screen.getByLabelText('E-Mail'), 'Ada@Example.com');
    await user.type(screen.getByLabelText('Passwort'), 'geheim123');
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));

    await vi.waitFor(() => {
      expect(store.getState().auth?.session?.user.email).toBe('ada@example.com');
    });
  });
});
