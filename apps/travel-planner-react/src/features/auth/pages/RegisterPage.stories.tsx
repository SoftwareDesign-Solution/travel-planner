/**
 * RegisterPage-Stories – Validierung und Passwortstärke im Registrierungsformular.
 *
 * @workshop storybook-react
 * @chapter storybook-react formulare/szenarien
 * @chapter storybook-react formulare/fehler
 * @chapter storybook-react interaktion/user-event
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { expect } from 'storybook/test';

import { rootReducer } from '@/app/store';

import preview from '../../../../.storybook/preview';
import { RegisterPage } from './RegisterPage';

const meta = preview.meta({
  title: 'Konto/RegisterPage',
  component: RegisterPage,
  // Die Seite braucht Store (Registrierungs-Thunk) und Router (Links, Navigation)
  decorators: [
    (Story) => (
      <Provider store={configureStore({ reducer: rootReducer })}>
        <MemoryRouter initialEntries={['/register']}>
          <div className="max-w-[460px]">
            <Story />
          </div>
        </MemoryRouter>
      </Provider>
    ),
  ],
});

/** @summary Leeres Formular: Meldungen an allen Pflichtfeldern und an der Zustimmung. */
export const EmptySubmit = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Konto erstellen' }));

    await expect(await canvas.findByText('Bitte gib deinen Vornamen ein.')).toBeVisible();
    await expect(canvas.getByText('Bitte gib deinen Nachnamen ein.')).toBeVisible();
    await expect(canvas.getByText('Bitte gib eine gültige E-Mail-Adresse ein.')).toBeVisible();
    await expect(
      canvas.getByText('Das Passwort muss mindestens 8 Zeichen lang sein.'),
    ).toBeVisible();
    await expect(
      canvas.getByText('Bitte akzeptiere die Nutzungsbedingungen.'),
    ).toBeVisible();
  },
});

/** @summary Die Stärke-Anzeige folgt dem eingegebenen Passwort. */
export const PasswordStrength = meta.story({
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText('Passwort');

    await userEvent.type(password, 'abc');
    await expect(canvas.getByText('schwach')).toBeVisible();

    await userEvent.clear(password);
    await userEvent.type(password, 'abcdefg1');
    await expect(canvas.getByText('solide')).toBeVisible();

    await userEvent.clear(password);
    await userEvent.type(password, 'abcdefgh1234!');
    await expect(canvas.getByText('stark')).toBeVisible();
  },
});

/** @summary Ohne Zustimmung zu den Nutzungsbedingungen keine Registrierung. */
export const MissingConsent = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Vorname'), 'Ada');
    await userEvent.type(canvas.getByLabelText('Nachname'), 'Lovelace');
    await userEvent.type(canvas.getByLabelText('E-Mail'), 'ada@example.com');
    await userEvent.type(canvas.getByLabelText('Passwort'), 'geheim123');
    await userEvent.click(canvas.getByRole('button', { name: 'Konto erstellen' }));

    await expect(
      await canvas.findByText('Bitte akzeptiere die Nutzungsbedingungen.'),
    ).toBeVisible();
    await expect(canvas.queryByText('Bitte gib deinen Vornamen ein.')).not.toBeInTheDocument();
  },
});
