/**
 * LoginPage-Stories – Validierung und Tastaturbedienung des Login-Formulars.
 *
 * @remarks
 * Die Seite meldet über Redux und `POST /login` an, ein `onSubmit`-Arg gibt es nicht.
 * Den Erfolg prüfen die Stories deshalb an der Anfrage, die MSW abfängt.
 *
 * Lösung zur Workshop-Aufgabe 5 „Formular per Tastatur testen“
 * (`TabOrder`, `FocusOnError`, `KeyboardLogin`, `WrongPassword`).
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/szenarien
 * @chapter storybook-react formulare/fehler
 * @chapter storybook-react formulare/tastatur
 * @chapter storybook-react interaktion/user-event
 */

/* Imports */
import { http, HttpResponse } from 'msw';
import { expect, fn, waitFor } from 'storybook/test';

import { API_BASE_URL } from '@/services/api-client';
import { API_ENDPOINTS } from '@/services/endpoints';
import { clearSession } from '@/utils/auth-storage';

import preview from '../../../../.storybook/preview';
import { LoginPage } from './LoginPage';

/* Constants */

/** Vollständige URL des Logins, z. B. `http://localhost:3001/login`. */
const loginUrl = `${API_BASE_URL}${API_ENDPOINTS.auth.login}`;

/** Antwort von json-server-auth nach erfolgreicher Anmeldung. */
const authResponse = {
  accessToken: 'test-token',
  user: { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' },
};

/** Hält den Body jeder Login-Anfrage fest. */
const loginRequest = fn();

const meta = preview.meta({
  title: 'Konto/LoginPage',
  component: LoginPage,
  parameters: { route: '/login' },
  decorators: [
    // Hintergrund wie im AuthLayout, sonst misst axe den Kontrast auf der Seitenfarbe
    (Story) => (
      <div className="bg-paper p-8">
        <div className="max-w-[460px]">
          <Story />
        </div>
      </div>
    ),
  ],
});

/** @summary Leeres Formular: Meldungen an E-Mail und Passwort, keine Anfrage. */
export const EmptySubmit = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Anmelden' }));

    await expect(
      await canvas.findByText('Bitte gib eine gültige E-Mail-Adresse ein.'),
    ).toBeVisible();
    await expect(canvas.getByText('Bitte gib dein Passwort ein.')).toBeVisible();
    await expect(canvas.getByLabelText('E-Mail')).toHaveAttribute('aria-invalid', 'true');
  },
});

/** @summary Ungültige E-Mail-Adresse. */
export const InvalidEmail = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('E-Mail'), 'keine-mail');
    await userEvent.type(canvas.getByLabelText('Passwort'), 'geheim123');
    await userEvent.click(canvas.getByRole('button', { name: 'Anmelden' }));

    await expect(
      await canvas.findByText('Bitte gib eine gültige E-Mail-Adresse ein.'),
    ).toBeVisible();
    await expect(canvas.queryByText('Bitte gib dein Passwort ein.')).not.toBeInTheDocument();
  },
});

/** @summary Tab-Reihenfolge vom Link „Jetzt registrieren“ bis „Anmelden“ und zurück. */
export const TabOrder = meta.story({
  play: async ({ canvas, userEvent }) => {
    const remember = canvas.getByRole('checkbox', { name: 'Angemeldet bleiben' });

    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Jetzt registrieren' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByLabelText('E-Mail')).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByLabelText('Passwort')).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: /zeigen/ })).toHaveFocus();
    await userEvent.tab();
    await expect(remember).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Anmelden' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(remember).toHaveFocus();
  },
});

/** @summary Enter im leeren Passwortfeld: Fokus springt zum ersten fehlerhaften Feld. */
export const FocusOnError = meta.story({
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByLabelText('E-Mail');
    const password = canvas.getByLabelText('Passwort');

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(password).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(
      await canvas.findByText('Bitte gib eine gültige E-Mail-Adresse ein.'),
    ).toBeVisible();
    await expect(canvas.getByText('Bitte gib dein Passwort ein.')).toBeVisible();
    await expect(email).toHaveFocus();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(password).toHaveAttribute('aria-invalid', 'true');
  },
});

/** @summary Anmelden nur mit der Tastatur, inklusive „Angemeldet bleiben“. */
export const KeyboardLogin = meta.story({
  beforeEach: ({ msw }) => {
    loginRequest.mockClear();
    msw.use(
      http.post(loginUrl, async ({ request }) => {
        loginRequest(await request.json());
        return HttpResponse.json(authResponse);
      }),
    );
    // Gespeicherte Sitzung nach der Story entfernen, sonst sind andere Stories angemeldet
    return () => clearSession();
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab(); // Link „Jetzt registrieren“
    await userEvent.tab();
    await userEvent.keyboard('ada@example.com');
    await userEvent.tab();
    await userEvent.keyboard('geheim123');
    await userEvent.tab(); // Button „zeigen“
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('checkbox', { name: 'Angemeldet bleiben' })).toBeChecked();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    await waitFor(() =>
      expect(loginRequest).toHaveBeenCalledWith({
        email: 'ada@example.com',
        password: 'geheim123',
      }),
    );
    await expect(loginRequest).toHaveBeenCalledTimes(1);
  },
});

/** @summary Falsches Passwort: Die Meldung des Servers erscheint über dem Formular. */
export const WrongPassword = meta.story({
  beforeEach: ({ msw }) => {
    // json-server-auth antwortet mit Status 400 und dem Fehlertext als JSON-String
    msw.use(http.post(loginUrl, () => HttpResponse.json('Incorrect password', { status: 400 })));
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('E-Mail'), 'ada@example.com');
    await userEvent.type(canvas.getByLabelText('Passwort'), 'falsch123');
    await userEvent.click(canvas.getByRole('button', { name: 'Anmelden' }));

    await expect(await canvas.findByText('E-Mail oder Passwort ist falsch.')).toBeVisible();
    await expect(canvas.getByLabelText('E-Mail')).toHaveValue('ada@example.com');
  },
});
