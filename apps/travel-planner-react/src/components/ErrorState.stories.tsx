/**
 * ErrorState-Stories – Fehlermeldung, wenn Daten nicht geladen werden konnten.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect, fn } from 'storybook/test';

import preview from '../../.storybook/preview';
import { ErrorState } from './ErrorState';

const meta = preview.meta({
  title: 'Rückmeldung/ErrorState',
  component: ErrorState,
  args: {
    title: 'Reiseziele konnten nicht geladen werden',
    message: 'Network Error – der Server ist nicht erreichbar.',
    onRetry: fn(),
  },
});

/** @summary Fehler mit Detailmeldung und „Erneut versuchen“. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Erneut versuchen' }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
});

/** @summary Ohne `onRetry`: kein Button. */
export const WithoutRetry = meta.story({
  args: { onRetry: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
});

/** @summary Nur Überschrift, ohne Detailmeldung. */
export const TitleOnly = meta.story({
  args: { message: undefined },
});
