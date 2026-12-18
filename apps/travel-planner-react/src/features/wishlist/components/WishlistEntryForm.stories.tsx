/**
 * WishlistEntryForm-Stories – Formular für eigene Wishlist-Einträge.
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/szenarien
 * @chapter storybook-react formulare/fehler
 * @chapter storybook-react interaktion/user-event
 * @chapter storybook-react formulare/tastatur
 * @chapter storybook-react a11y/addon
 */

/* Imports */
import { expect, fn } from 'storybook/test';

import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import preview from '../../../../.storybook/preview';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Constants */
const lissabon: WishlistFormInput = {
  title: 'Lissabon', country: 'Portugal', season: 'Frühling',
  description: 'Städtereise am Tejo', tags: 'Kultur, Meer',
  price: 749, duration: 5, imageUrl: 'https://example.com/lissabon.webp',
};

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

/** @summary Leeres Formular zum Anlegen. */
export const Empty = meta.story({});

/** @summary Mit Startwerten, z. B. beim Bearbeiten. */
export const Prefilled = meta.story({
  args: { defaultValues: lissabon },
});

/** @summary Startwerte stehen in den Feldern, gefunden über ihr Label. */
export const InitialValues = Prefilled.extend({
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Titel')).toHaveValue('Lissabon');
    await expect(canvas.getByLabelText('Preis ab (€)')).toHaveValue(749);
    await expect(canvas.getByLabelText('Frühling')).toBeChecked();
  },
});

/** @summary Ungültig absenden, Meldungen prüfen, korrigieren und speichern. */
export const Validation = Prefilled.extend({
  play: async ({ args, canvas, userEvent, step }) => {
    const title = canvas.getByLabelText('Titel');
    const price = canvas.getByLabelText('Preis ab (€)');
    const save = canvas.getByRole('button', { name: /hinzufügen/ });
    const titleError = 'Bitte gib einen Titel ein.';
    const priceError = 'Der Preis darf nicht negativ sein.';
    await step('Ungültig absenden', async () => {
      await userEvent.clear(title);
      await userEvent.clear(price);
      await userEvent.type(price, '-1');
      await userEvent.click(save);
      await expect(await canvas.findByText(titleError)).toBeVisible();
      await expect(await canvas.findByText(priceError)).toBeVisible();
      await expect(title).toBeInvalid();
      await expect(title).toHaveAccessibleDescription(titleError);
      await expect(args.onSubmit).not.toHaveBeenCalled();
    });
    await step('Korrigieren und speichern', async () => {
      await userEvent.type(title, 'Lissabon');
      await userEvent.clear(price);
      await userEvent.type(price, '749');
      await userEvent.click(save);
      await expect(args.onSubmit).toHaveBeenCalledTimes(1);
      await expect(canvas.queryByText(titleError)).toBeNull();
      await expect(canvas.queryByText(priceError)).toBeNull();
      await expect(title).toBeValid();
      await expect(price).toBeValid();
      await expect(args.onSubmit).toHaveBeenCalledWith(
        { ...lissabon, tags: ['Kultur', 'Meer'] },
        expect.anything(),
      );
    });
  },
});

/** @summary Tab-Reihenfolge vorwärts und rückwärts. */
export const TabOrder = Empty.extend({
  play: async ({ canvas, userEvent }) => {
    const title = canvas.getByLabelText('Titel');
    const country = canvas.getByLabelText('Land');
    await userEvent.tab();
    await expect(title).toHaveFocus();
    await userEvent.tab();
    await expect(country).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(title).toHaveFocus();
  },
});

/** @summary Nach fehlerhaftem Absenden steht der Fokus im ersten fehlerhaften Feld. */
export const FocusOnError = Empty.extend({
  play: async ({ args, canvas, userEvent }) => {
    const save = canvas.getByRole('button', { name: /hinzufügen/ });
    await userEvent.click(save);
    await canvas.findByText('Bitte gib einen Titel ein.');
    await expect(canvas.getByLabelText('Titel')).toHaveFocus();
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

/** @summary Formular nur mit der Tastatur ausfüllen und speichern. */
export const KeyboardOnly = Empty.extend({
  play: async ({ args, canvas, userEvent }) => {
    const fill = async (label: string | RegExp, keys: string) => {
      await userEvent.tab();
      await expect(canvas.getByLabelText(label)).toHaveFocus();
      await userEvent.keyboard(keys);
    };
    await fill('Titel', 'Lissabon');
    await fill('Land', 'Portugal');
    await fill('Beschreibung', 'Städtereise am Tejo');
    await fill('Sommer', '{ArrowLeft}');
    await expect(canvas.getByLabelText('Frühling')).toBeChecked();

    await userEvent.tab();
    await userEvent.keyboard('{Enter}'); // Kachel „Wochenende“: 2–3 Tage
    // 5 weitere Kacheln, Dauer und Höchstdauer überspringen
    for (let i = 0; i < 7; i++) await userEvent.tab();
    await fill('Preis ab (€)', '749');
    await fill(/Tags/, 'Kultur, Meer');
    await fill('Bild-URL', lissabon.imageUrl);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith(
      { ...lissabon, duration: 2, durationMax: 3, tags: ['Kultur', 'Meer'] },
      expect.anything(),
    );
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
