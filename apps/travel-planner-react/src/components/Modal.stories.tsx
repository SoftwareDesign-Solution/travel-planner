/**
 * Modal-Stories – Dialog auf Basis des nativen `<dialog>`-Elements.
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/tastatur
 */

/* Imports */
import { useState } from 'react';
import { expect, fn, screen } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Modal } from './Modal';

const meta = preview.meta({
  title: 'Layout/Modal',
  component: Modal,
  args: {
    open: true,
    onClose: fn(),
    title: 'Ziel hinzufügen',
    children: <p className="text-ink-soft">Inhalt des Dialogs, z. B. ein Formular.</p>,
  },
  // Geöffnet halten bzw. schließen wie in der App
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
          Dialog öffnen
        </button>
        <Modal
          {...args}
          open={open}
          onClose={() => {
            setOpen(false);
            args.onClose();
          }}
        />
      </>
    );
  },
});

/** @summary Geöffneter Dialog; der Schließen-Button ruft `onClose` auf. */
export const Default = meta.story({
  play: async ({ args, userEvent }) => {
    // Der Dialog liegt per Portal in <body>, daher über `screen` statt `canvas` suchen
    const dialog = await screen.findByRole('dialog', { name: 'Ziel hinzufügen' });
    await expect(dialog).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Dialog schließen' }));
    await expect(args.onClose).toHaveBeenCalledOnce();
  },
});

/** @summary Escape schließt den Dialog. */
export const CloseWithEscape = meta.story({
  play: async ({ args, userEvent }) => {
    await screen.findByRole('dialog', { name: 'Ziel hinzufügen' });
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalled();
  },
});
