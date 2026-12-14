/**
 * Checkbox-Stories – Kontrollkästchen mit Beschriftung.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Checkbox } from './Checkbox';

const meta = preview.meta({
  title: 'Formular/Checkbox',
  component: Checkbox,
  args: { children: 'Angemeldet bleiben' },
});

/** @summary Per Klick auf die Beschriftung umschalten. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Angemeldet bleiben' });
    await expect(checkbox).not.toBeChecked();
    await userEvent.click(canvas.getByText('Angemeldet bleiben'));
    await expect(checkbox).toBeChecked();
  },
});

/** @summary Längere Beschriftung über mehrere Zeilen. */
export const LongLabel = meta.story({
  args: {
    children: 'Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.',
  },
});
