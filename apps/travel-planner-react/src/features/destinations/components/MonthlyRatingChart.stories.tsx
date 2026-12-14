/**
 * MonthlyRatingChart-Stories – Balkendiagramm „Beste Reisezeit“.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { MonthlyRatingChart } from './MonthlyRatingChart';

const meta = preview.meta({
  title: 'Reiseziele/MonthlyRatingChart',
  component: MonthlyRatingChart,
  // Kyoto: Kirschblüte im Frühling, Laubfärbung im Herbst
  args: { ratings: [2, 3, 5, 5, 4, 2, 2, 2, 3, 5, 5, 3] },
  decorators: [
    (Story) => (
      <div className="max-w-[640px]">
        <Story />
      </div>
    ),
  ],
});

/** @summary Zwölf Monate; Bewertungen stehen für Screenreader als Text bereit. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(12);
    await expect(canvas.getByText('April: 5 von 5')).toBeInTheDocument();
  },
});

/** @summary Ganzjahresziel mit durchgehend guter Bewertung. */
export const AllYear = meta.story({
  args: { ratings: [4, 4, 4, 5, 5, 5, 5, 5, 5, 4, 4, 4] },
});

/** @summary Ausgeprägte Saison (z. B. Skigebiet). */
export const WinterOnly = meta.story({
  args: { ratings: [5, 5, 4, 2, 1, 1, 1, 1, 1, 1, 3, 5] },
});
