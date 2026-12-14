/**
 * SelectField-Stories – Auswahlfeld mit Label und Fehlermeldung.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import { SEASONS } from '@/schemas/destination.schema';

import preview from '../../.storybook/preview';
import { SelectField } from './SelectField';

const meta = preview.meta({
  title: 'Formular/SelectField',
  component: SelectField,
  args: { label: 'Saison', options: SEASONS, defaultValue: 'Sommer' },
});

/** @summary Saison auswählen. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByLabelText('Saison');
    await userEvent.selectOptions(select, 'Winter');
    await expect(select).toHaveValue('Winter');
  },
});

/** @summary Mit Fehlermeldung. */
export const WithError = meta.story({
  args: { error: 'Bitte wähle eine Saison.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Saison')).toHaveAttribute('aria-invalid', 'true');
  },
});
