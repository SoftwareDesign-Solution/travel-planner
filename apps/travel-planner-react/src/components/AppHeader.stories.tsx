/**
 * AppHeader-Stories – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { AppHeader } from './AppHeader';

const meta = preview.meta({
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
});

/** @summary Header mit beiden Konto-Zuständen (Bedingung folgt in Phase 8). */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Hauptnavigation' })).toBeVisible();
  },
});
