/**
 * InputField-Stories – Textfeld mit Label und Fehlermeldung.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { InputField } from './InputField';

const meta = preview.meta({
  title: 'Formular/InputField',
  component: InputField,
  args: { label: 'E-Mail', type: 'email', placeholder: 'ada@example.com' },
});

/** @summary Leeres Feld; das Label ist mit dem Feld verknüpft. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('E-Mail')).toBeVisible();
  },
});

/** @summary Mit Fehlermeldung, verknüpft über `aria-describedby`. */
export const WithError = meta.story({
  args: { error: 'Bitte gib eine gültige E-Mail-Adresse ein.' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('E-Mail');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(/gültige E-Mail-Adresse/);
  },
});
