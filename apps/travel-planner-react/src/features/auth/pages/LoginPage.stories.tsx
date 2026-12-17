/**
 * LoginPage-Stories – Validierung des Login-Formulars.
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/szenarien
 * @chapter storybook-react formulare/fehler
 * @chapter storybook-react interaktion/user-event
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { LoginPage } from './LoginPage';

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
