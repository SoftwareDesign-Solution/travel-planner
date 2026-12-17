/**
 * DestinationsPage-Stories – Katalogseite mit simulierter API (MSW).
 *
 * @remarks
 * Die Seite lädt die Reiseziele selbst (Redux-Thunk, axios). Statt die Daten als
 * Props zu übergeben, beantwortet MSW die Anfrage an `GET /destinations` im
 * Browser. Jede Story setzt ihre Antwort in `beforeEach` über `msw.use(...)`.
 *
 * @workshop storybook-react
 * @chapter storybook-react mocks/msw
 * @chapter storybook-react mocks/zustaende
 * @chapter storybook-react a11y/befunde
 * @chapter storybook-react args/parameter
 */

/* Imports */
import type { ReactNode } from 'react';

import { configureStore } from '@reduxjs/toolkit';
import { http, HttpResponse } from 'msw';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { expect } from 'storybook/test';

import { rootReducer, type RootState } from '@/app/store';
import { destinationHandlers, destinationsUrl } from '@/mocks/handlers';

import preview from '../../../../.storybook/preview';
import { DestinationsPage } from './DestinationsPage';

/* Components */

/** Eigener Store je Story, damit geladene Daten nicht in die nächste Story wandern. */
function StoreProvider({
  children,
  preloadedState,
}: {
  children: ReactNode;
  /** Startzustand, z. B. für Zustände, die sich über die API nicht dauerhaft zeigen lassen. */
  preloadedState?: Partial<RootState>;
}) {
  const [store] = useState(() =>
    configureStore({ reducer: rootReducer, preloadedState }),
  );
  return <Provider store={store}>{children}</Provider>;
}

const meta = preview.meta({
  title: 'Reiseziele/DestinationsPage',
  component: DestinationsPage,
  parameters: {
    layout: 'fullscreen',
    // Docs-Seite: jede Story in einem eigenen iframe. Inline teilen sich alle Stories
    // dasselbe Fenster und damit denselben MSW-Worker – der zuletzt gesetzte Handler
    // (z. B. die endlose Antwort aus `Loading`) gälte dann für alle Stories.
    docs: { story: { inline: false, height: '720px' } },
    // Bekannter Verstoß `heading-order`: Die Karten-Überschriften (h3) folgen direkt
    // auf die Seitenüberschrift (h1). Bleibt bewusst als Beispiel für den Workshop
    // sichtbar (Accessibility-Panel → Violations), lässt die Story-Tests aber nicht
    // scheitern. Behebung: Karten-Überschrift als h2.
    a11y: { test: 'todo' },
  },
  // Die Seite braucht Store (Thunks) und Router (Links, Navigation zum Login)
  decorators: [
    (Story, { parameters }) => (
      <StoreProvider
        preloadedState={
          parameters.preloadedState as Partial<RootState> | undefined
        }
      >
        <MemoryRouter initialEntries={['/destinations']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
  // Standard für alle Stories: die Reiseziele werden erfolgreich geladen
  beforeEach: ({ msw }) => {
    msw.use(...destinationHandlers);
  },
});

/** @summary Reiseziele erfolgreich geladen. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { name: 'Lissabon, Portugal' }),
    ).toBeVisible();
    await expect(canvas.getAllByRole('article')).toHaveLength(3);
  },
});

/** @summary Die API liefert keine Reiseziele. */
export const Empty = meta.story({
  beforeEach: ({ msw }) => {
    msw.use(http.get(destinationsUrl, () => HttpResponse.json([])));
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Noch keine Reiseziele vorhanden'),
    ).toBeVisible();
  },
});

/**
 * @summary Ladezustand.
 *
 * Über den Startzustand statt über MSW: Eine nie beantwortete Anfrage
 * (`delay('infinite')`) bricht der `apiClient` nach 10 Sekunden ab (Timeout),
 * danach zeigt die Seite den Fehler. Mit Status `loading` startet die Seite
 * keinen Abruf und bleibt im Ladezustand.
 */
export const Loading = meta.story({
  parameters: {
    preloadedState: {
      destinations: { items: [], status: 'loading', error: null },
    },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Reiseziele werden geladen …'),
    ).toBeVisible();
  },
});

/** @summary Serverfehler: Die API antwortet mit Status 500. */
export const ServerError = meta.story({
  beforeEach: ({ msw }) => {
    msw.use(
      http.get(destinationsUrl, () => new HttpResponse(null, { status: 500 })),
    );
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Reiseziele konnten nicht geladen werden'),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Erneut versuchen' }),
    ).toBeVisible();
  },
});

/**
 * @summary Nach einem Serverfehler lädt „Erneut versuchen“ die Reiseziele.
 *
 * Eigene Story, weil die Docs-Seite die Stories im iframe samt Play-Funktion
 * zeigt: In `ServerError` würde sonst der Endzustand nach dem Klick erscheinen.
 * Dauerhaft 500 statt `{ once: true }` – sonst bekam ein zweiter Abruf beim
 * erneuten Rendern schon die Daten.
 */
export const RetryAfterError = meta.story({
  beforeEach: ({ msw }) => {
    msw.use(
      http.get(destinationsUrl, () => new HttpResponse(null, { status: 500 })),
    );
  },
  play: async ({ canvas, msw, userEvent }) => {
    await expect(
      await canvas.findByText('Reiseziele konnten nicht geladen werden'),
    ).toBeVisible();

    // Server wieder erreichbar: Erfolgs-Handler davorsetzen, dann erneut versuchen
    msw.use(...destinationHandlers);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Erneut versuchen' }),
    );

    await expect(
      await canvas.findByRole('heading', { name: 'Lissabon, Portugal' }),
    ).toBeVisible();
  },
});
