/**
 * WishlistEntryForm-Stories – Formular für eigene Wishlist-Einträge.
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/szenarien
 * @chapter storybook-react formulare/fehler
 * @chapter storybook-react interaktion/user-event
 */

/* Imports */
import { expect, fn } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { WishlistEntryForm } from './WishlistEntryForm';

const meta = preview.meta({
  title: 'Reiseziele/WishlistEntryForm',
  component: WishlistEntryForm,
  args: { submitLabel: 'Zur Wishlist hinzufügen', onSubmit: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-[640px]">
        <Story />
      </div>
    ),
  ],
});

/** @summary Leeres Formular zeigt beim Absenden die Fehlermeldungen. */
export const Validation = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Zur Wishlist hinzufügen' }));

    await expect(await canvas.findByText('Bitte gib einen Titel ein.')).toBeVisible();
    await expect(canvas.getByText('Bitte gib einen Preis ein.')).toBeVisible();
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

/** @summary Eine Dauer-Kachel setzt Dauer und Höchstdauer. */
export const DurationPreset = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Kurzurlaub/ }));

    await expect(canvas.getByLabelText('Dauer (Tage)')).toHaveValue(4);
    await expect(canvas.getByLabelText('Höchstdauer (optional)')).toHaveValue(6);
  },
});

/** @summary Gültige Eingaben werden mit Tags als Liste übergeben. */
export const Submit = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Titel'), 'Gardasee');
    await userEvent.type(canvas.getByLabelText('Land'), 'Italien');
    await userEvent.type(canvas.getByLabelText('Beschreibung'), 'Segeln, Radfahren und Eis.');
    await userEvent.click(canvas.getByRole('button', { name: /Wochenende/ }));
    await userEvent.type(canvas.getByLabelText('Preis ab (€)'), '690');
    await userEvent.type(canvas.getByLabelText(/Tags/), 'See, Sport');
    await userEvent.type(canvas.getByLabelText('Bild-URL'), 'https://example.com/garda.jpg');
    await userEvent.click(canvas.getByRole('button', { name: 'Zur Wishlist hinzufügen' }));

    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Gardasee', tags: ['See', 'Sport'], duration: 2 }),
      expect.anything(),
    );
  },
});

/** @summary Fehler vom Server über dem Formular. */
export const WithFormError = meta.story({
  args: { formError: 'Der Server ist nicht erreichbar. Läuft die Mock-API?' },
});
