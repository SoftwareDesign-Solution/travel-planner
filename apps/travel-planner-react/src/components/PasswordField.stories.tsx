/**
 * PasswordField-Stories – Passwortfeld mit „zeigen / verbergen“.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { PasswordField } from './PasswordField';

const meta = preview.meta({
  title: 'Formular/PasswordField',
  component: PasswordField,
  args: { label: 'Passwort', defaultValue: 'geheim123' },
});

/** @summary Passwort ein- und ausblenden. */
export const ToggleVisibility = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Passwort');
    await expect(input).toHaveAttribute('type', 'password');

    // Regex statt ganzem Namen: passt auch auf den Starter der Aufgabe storybook-react/06
    await userEvent.click(canvas.getByRole('button', { name: /zeigen/ }));
    await expect(input).toHaveAttribute('type', 'text');
    await expect(canvas.getByRole('button', { name: 'Passwort verbergen' })).toBeVisible();
  },
});

/** @summary Mit Fehlermeldung. */
export const WithError = meta.story({
  args: { error: 'Das Passwort muss mindestens 8 Zeichen lang sein.' },
});
