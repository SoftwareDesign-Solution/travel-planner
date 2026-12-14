/**
 * Tests für das Wishlist-Formular mit der React Testing Library.
 *
 * @remarks
 * Gleiche Fälle wie in `WishlistEntryForm.stories.tsx`, hier ohne Storybook:
 * zum Vergleich der beiden Testansätze im Workshop.
 */

/* Imports */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WishlistEntryForm } from './WishlistEntryForm';

/* Functions */
function setup() {
  const onSubmit = vi.fn();
  const user = userEvent.setup();
  render(<WishlistEntryForm submitLabel="Speichern" onSubmit={onSubmit} />);
  return { onSubmit, user };
}

describe('WishlistEntryForm', () => {
  it('zeigt bei leerem Formular Fehlermeldungen und sendet nicht', async () => {
    const { onSubmit, user } = setup();

    await user.click(screen.getByRole('button', { name: 'Speichern' }));

    expect(await screen.findByText('Bitte gib einen Titel ein.')).toBeVisible();
    expect(screen.getByText('Bitte gib einen Preis ein.')).toBeVisible();
    expect(screen.getByLabelText('Titel')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('setzt mit einer Dauer-Kachel Dauer und Höchstdauer', async () => {
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: /Kurzurlaub/ }));

    expect(screen.getByLabelText('Dauer (Tage)')).toHaveValue(4);
    expect(screen.getByLabelText('Höchstdauer (optional)')).toHaveValue(6);
    expect(screen.getByRole('button', { name: /Kurzurlaub/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('meldet eine Höchstdauer, die nicht länger als die Dauer ist', async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText('Dauer (Tage)'), '7');
    await user.type(screen.getByLabelText('Höchstdauer (optional)'), '5');
    await user.click(screen.getByRole('button', { name: 'Speichern' }));

    expect(
      await screen.findByText('Die Höchstdauer muss länger als die Dauer sein.'),
    ).toBeVisible();
  });

  it('übergibt gültige Werte mit Tags als Liste', async () => {
    const { onSubmit, user } = setup();

    await user.type(screen.getByLabelText('Titel'), 'Gardasee');
    await user.type(screen.getByLabelText('Land'), 'Italien');
    await user.type(screen.getByLabelText('Beschreibung'), 'Segeln, Radfahren und Eis.');
    await user.click(screen.getByRole('radio', { name: 'Herbst' }));
    await user.click(screen.getByRole('button', { name: /Wochenende/ }));
    await user.type(screen.getByLabelText('Preis ab (€)'), '690');
    await user.type(screen.getByLabelText(/Tags/), 'See, Sport, See');
    await user.type(screen.getByLabelText('Bild-URL'), 'https://example.com/garda.jpg');
    await user.click(screen.getByRole('button', { name: 'Speichern' }));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      title: 'Gardasee',
      season: 'Herbst',
      duration: 2,
      durationMax: 3,
      price: 690,
      tags: ['See', 'Sport'],
    });
  });

  it('zeigt einen Fehler vom Server über dem Formular', () => {
    render(
      <WishlistEntryForm
        submitLabel="Speichern"
        onSubmit={vi.fn()}
        formError="Der Server ist nicht erreichbar."
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Der Server ist nicht erreichbar.');
  });
});
