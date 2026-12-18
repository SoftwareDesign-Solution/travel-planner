/**
 * DestinationDetailPage-Stories – Detailseite mit simulierter API (MSW).
 *
 * @remarks
 * Die Seite liest den Slug aus der URL und lädt das Reiseziel über
 * `GET /destinations?slug=…`. MSW beantwortet die Anfrage im Browser.
 * `useParams` liefert den Slug nur innerhalb einer passenden `Route`:
 * Die Render-Funktion legt sie an, `parameters.route` gibt den Pfad vor.
 *
 * Lösung zur Workshop-Aufgabe 2 „Komponente mit MSW in drei Zuständen“.
 *
 * @workshop storybook-react
 * @chapter storybook-react mocks/msw
 * @chapter storybook-react mocks/zustaende
 */

/* Imports */
import { delay, http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { expect } from 'storybook/test';

import { mockDestinations } from '@/mocks/destinations';
import { destinationHandlers, destinationsUrl } from '@/mocks/handlers';

import preview from '../../../../.storybook/preview';
import { DestinationDetailPage } from './DestinationDetailPage';

const meta = preview.meta({
  title: 'Reiseziele/DestinationDetailPage',
  component: DestinationDetailPage,
  parameters: {
    layout: 'fullscreen',
    route: '/destinations/lissabon-pt',
    // Docs-Seite: jede Story in einem eigenen iframe, sonst teilen sich alle
    // Stories denselben MSW-Worker (siehe DestinationsPage.stories.tsx)
    docs: { story: { inline: false, height: '720px' } },
  },
  render: () => (
    <Routes>
      <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
    </Routes>
  ),
  // Standard für alle Stories: die Reiseziele werden erfolgreich geladen
  beforeEach: ({ msw }) => {
    msw.use(...destinationHandlers);
  },
});

/** @summary Reiseziel erfolgreich geladen. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { level: 1, name: 'Lissabon, Portugal' }),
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
      await canvas.findByText('Reiseziel konnte nicht geladen werden'),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Erneut versuchen' }),
    ).toBeVisible();
  },
});

/**
 * @summary Leerzustand: Die API liefert eine leere Liste.
 *
 * json-server filtert über `?slug=` und antwortet ohne Treffer mit `[]`.
 * Die Seite meldet dann „Reiseziel nicht gefunden“.
 */
export const NotFound = meta.story({
  beforeEach: ({ msw }) => {
    msw.use(http.get(destinationsUrl, () => HttpResponse.json([])));
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Reiseziel nicht gefunden'),
    ).toBeVisible();
  },
});

/**
 * @summary Ladezustand: Die API antwortet nicht.
 *
 * Die Seite hält ihren Ladezustand lokal, nicht im Store. Anders als bei der
 * DestinationsPage hilft `preloadedState` hier nicht. Nach 10 Sekunden bricht
 * der `apiClient` ab (Timeout) und die Seite zeigt den Fehler.
 */
export const Loading = meta.story({
  beforeEach: ({ msw }) => {
    msw.use(
      http.get(destinationsUrl, async () => {
        await delay('infinite');
        return HttpResponse.json([]);
      }),
    );
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Reiseziel wird geladen …'),
    ).toBeVisible();
  },
});

/**
 * @summary Zusatz: Der Handler filtert nach dem Slug wie json-server.
 *
 * Mit diesem Handler zeigt jede Route das passende Reiseziel, ein unbekannter
 * Slug führt ohne eigene Antwort zu „Reiseziel nicht gefunden“.
 */
export const Kyoto = meta.story({
  parameters: { route: '/destinations/kyoto-jp' },
  beforeEach: ({ msw }) => {
    msw.use(
      http.get(destinationsUrl, ({ request }) => {
        const slug = new URL(request.url).searchParams.get('slug');
        return HttpResponse.json(
          slug ? mockDestinations.filter((d) => d.slug === slug) : mockDestinations,
        );
      }),
    );
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { level: 1, name: 'Kyoto, Japan' }),
    ).toBeVisible();
  },
});
