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

    await userEvent.click(canvas.getByRole('button', { name: 'Passwort anzeigen' }));
    await expect(input).toHaveAttribute('type', 'text');
  },
});

/** @summary Mit Fehlermeldung. */
export const WithError = meta.story({
  args: { error: 'Das Passwort muss mindestens 8 Zeichen lang sein.' },
});
