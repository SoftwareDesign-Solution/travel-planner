/**
 * LoadingState-Stories – Hinweis, solange Daten geladen werden.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { LoadingState } from './LoadingState';

const meta = preview.meta({
  title: 'Rückmeldung/LoadingState',
  component: LoadingState,
});

/** @summary Standardtext ohne eigene Meldung. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Wird geladen …')).toBeVisible();
  },
});

/** @summary Eigener Text, z. B. für den Katalog. */
export const CustomMessage = meta.story({
  args: { message: 'Reiseziele werden geladen …' },
});
