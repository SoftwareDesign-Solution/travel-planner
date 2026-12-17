/**
 * EditDeleteActions-Stories – Bearbeiten und Löschen mit Rückfrage.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect, fn } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { EditDeleteActions } from './EditDeleteActions';

const meta = preview.meta({
  title: 'Reiseziele/EditDeleteActions',
  component: EditDeleteActions,
  args: { title: 'Kyoto', onDelete: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-[320px]">
        <Story />
      </div>
    ),
  ],
});

/** @summary Löschen erst nach Bestätigung; der Fokus liegt zunächst auf „Abbrechen“. */
export const ConfirmDelete = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Kyoto löschen' }));
    await expect(canvas.getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    await expect(args.onDelete).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole('button', { name: 'Entfernen' }));
    await expect(args.onDelete).toHaveBeenCalledOnce();
  },
});

/** @summary Abbrechen lässt den Eintrag stehen. */
export const CancelDelete = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Kyoto löschen' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Abbrechen' }));
    await expect(canvas.getByRole('button', { name: 'Kyoto löschen' })).toBeVisible();
    await expect(args.onDelete).not.toHaveBeenCalled();
  },
});

/** @summary Mit Bearbeiten-Funktion (ab Phase 10). */
export const WithEdit = meta.story({
  args: { onEdit: fn() },
});

/** @summary Während des Löschens gesperrt. */
export const Deleting = meta.story({
  args: { deleting: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Kyoto: Wird entfernt …' })).toBeDisabled();
  },
});
