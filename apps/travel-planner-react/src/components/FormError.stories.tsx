/**
 * FormError-Stories – formularweiter Fehler.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { FormError } from './FormError';

const meta = preview.meta({
  title: 'Formular/FormError',
  component: FormError,
  args: { message: 'E-Mail oder Passwort ist falsch.' },
});

/** @summary Fehlermeldung mit `role="alert"`. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('E-Mail oder Passwort ist falsch.');
  },
});

/** @summary Ohne Meldung wird nichts angezeigt. */
export const Empty = meta.story({
  args: { message: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
  },
});
