/**
 * TextAreaField-Stories – mehrzeiliges Textfeld mit Label, Hinweis und Fehlermeldung.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { TextAreaField } from './TextAreaField';

const meta = preview.meta({
  title: 'Formular/TextAreaField',
  component: TextAreaField,
  args: { label: 'Beschreibung', placeholder: 'Was macht das Ziel besonders?' },
});

/** @summary Leeres Feld mit Platzhalter. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByLabelText('Beschreibung');
    await userEvent.type(textarea, 'Segeln am Gardasee');
    await expect(textarea).toHaveValue('Segeln am Gardasee');
  },
});

/** @summary Mit Zeichenzähler als Hinweis. */
export const WithHint = meta.story({
  args: {
    defaultValue: 'Segeln, Radfahren und Eis am Ufer.',
    hint: <p className="text-right font-mono text-[11px] text-ink-mute">34 / 500</p>,
  },
});

/** @summary Mit Fehlermeldung. */
export const WithError = meta.story({
  args: {
    defaultValue: 'Zu kurz',
    error: 'Die Beschreibung muss mindestens 10 Zeichen lang sein.',
  },
});
