/**
 * Tests für die DestinationCard mit der React Testing Library.
 */

/* Imports */
import { render, screen } from '@testing-library/react';
// import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import { type CardDestination, DestinationCard } from './DestinationCard';

/* Constants */
const kyoto: CardDestination = {
  title: 'Kyoto',
  country: 'Japan',
  description: 'Alte Tempel, traditionelle Gärten und Teehäuser.',
  season: 'Frühling',
  tags: ['Kultur', 'Tempel', 'Kirschblüte', 'Kulinarik'],
  price: 2399,
  duration: 7,
  durationMax: 10,
  imageUrl: 'https://example.com/kyoto.jpg',
};

describe('DestinationCard', () => {
  it('zeigt Titel, Land, Saison und Bild mit Alternativtext', () => {
    render(<DestinationCard destination={kyoto} />);

    expect(screen.getByRole('heading', { name: 'Kyoto, Japan' })).toBeVisible();
    expect(screen.getByText('Frühling')).toBeVisible();
    expect(screen.getByRole('img', { name: 'Kyoto, Japan' })).toHaveAttribute(
      'src',
      kyoto.imageUrl,
    );
  });

  it('formatiert Preis und Reisedauer', () => {
    render(<DestinationCard destination={kyoto} />);

    expect(screen.getByText('ab 2.399 €')).toBeVisible();
    expect(screen.getByText('7–10 Tage')).toBeVisible();
  });

  it('zeigt höchstens drei Tags bzw. so viele wie `maxTags`', () => {
    const { rerender } = render(<DestinationCard destination={kyoto} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByText('Kulinarik')).not.toBeInTheDocument();

    rerender(<DestinationCard destination={kyoto} maxTags={4} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });

  // Vor der Umstellung auf Links (`to` statt `onOpen`)
  // it('macht den Titel nur mit `onOpen` zum Button', async () => {
  //   const onOpen = vi.fn();
  //   const { rerender } = render(<DestinationCard destination={kyoto} />);
  //   expect(screen.queryByRole('button')).not.toBeInTheDocument();
  //
  //   rerender(<DestinationCard destination={kyoto} onOpen={onOpen} />);
  //   await userEvent.click(screen.getByRole('button', { name: 'Kyoto, Japan' }));
  //   expect(onOpen).toHaveBeenCalledOnce();
  // });

  it('macht den Titel nur mit `to` zum Link', () => {
    const { rerender } = render(<DestinationCard destination={kyoto} />, { wrapper: MemoryRouter });
    expect(screen.queryByRole('link')).not.toBeInTheDocument();

    rerender(<DestinationCard destination={kyoto} to="/destinations/kyoto-jp" />);
    expect(screen.getByRole('link', { name: 'Kyoto, Japan' })).toHaveAttribute(
      'href',
      '/destinations/kyoto-jp',
    );
  });

  it('rendert die übergebene Aktionszeile', () => {
    render(
      <DestinationCard
        destination={kyoto}
        actions={<button type="button">+ Zur Wishlist</button>}
      />,
    );

    expect(screen.getByRole('button', { name: '+ Zur Wishlist' })).toBeVisible();
  });
});
