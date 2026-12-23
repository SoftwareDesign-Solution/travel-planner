/**
 * Tests für das Formular „Reise planen“: Datumsprüfung und Hinweis zu den Nächten.
 */

/* Imports */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TripForm, type TripFormProps } from './TripForm';

/* Functions */
function setup(props: Partial<TripFormProps> = {}) {
  const onSubmit = vi.fn();
  render(
    <TripForm
      defaultValues={{ wishlistId: 3, startDate: '', endDate: '', notes: '' }}
      today="2026-12-23"
      duration={5}
      onSubmit={onSubmit}
      {...props}
    />,
  );
  return { onSubmit, user: userEvent.setup() };
}

describe('TripForm', () => {
  it('meldet Start in der Vergangenheit und Ende vor dem Start', async () => {
    const { onSubmit, user } = setup();

    await user.type(screen.getByLabelText('Startdatum'), '2026-12-02');
    await user.type(screen.getByLabelText('Enddatum'), '2026-11-28');
    await user.click(screen.getByRole('button', { name: 'Reise speichern' }));

    expect(await screen.findByText('Das Startdatum liegt in der Vergangenheit.')).toBeVisible();
    expect(screen.getByText('Das Enddatum muss nach dem Startdatum liegen.')).toBeVisible();
    expect(screen.getByText(/Zeitraum bitte prüfen/)).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('zeigt die Nächte und vergleicht sie mit der empfohlenen Dauer', async () => {
    const { user } = setup({ duration: 7, durationMax: 10 });

    await user.type(screen.getByLabelText('Startdatum'), '2027-04-12');
    await user.type(screen.getByLabelText('Enddatum'), '2027-04-15');

    expect(screen.getByText(/3 Nächte · kürzer als empfohlen \(7–10 Tage\)/)).toBeVisible();
  });

  it('speichert geprüfte Werte mit gekürzten Notizen', async () => {
    const { onSubmit, user } = setup();

    await user.type(screen.getByLabelText('Startdatum'), '2027-04-12');
    await user.type(screen.getByLabelText('Enddatum'), '2027-04-17');
    await user.type(screen.getByLabelText('Notizen'), '  Tram 28  ');
    await user.click(screen.getByRole('button', { name: 'Reise speichern' }));

    expect(onSubmit).toHaveBeenCalledWith(
      { wishlistId: 3, startDate: '2027-04-12', endDate: '2027-04-17', notes: 'Tram 28' },
      expect.anything(),
    );
  });

  it('lässt eine laufende Reise mit unverändertem Startdatum speichern', async () => {
    const { onSubmit, user } = setup({
      defaultValues: { wishlistId: 3, startDate: '2026-12-12', endDate: '2026-12-16', notes: '' },
      originalStartDate: '2026-12-12',
    });

    await user.click(screen.getByRole('button', { name: 'Reise speichern' }));

    expect(onSubmit).toHaveBeenCalled();
  });
});
