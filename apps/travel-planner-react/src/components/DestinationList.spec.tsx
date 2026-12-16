/**
 * Tests für die DestinationList mit der React Testing Library.
 */

/* Imports */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import type { CardDestination } from '@/components/DestinationCard';

import { DestinationList } from './DestinationList';

/* Constants */
const createItem = (id: number, title: string): CardDestination & { id: number } => ({
  id,
  title,
  country: 'Portugal',
  description: 'Beschreibung',
  season: 'Sommer',
  tags: ['Meer'],
  price: 749,
  duration: 5,
  imageUrl: `https://example.com/${id}.jpg`,
});

const items = [createItem(1, 'Lissabon'), createItem(2, 'Porto')];

describe('DestinationList', () => {
  it('zeigt beim Laden nur den Ladezustand', () => {
    render(<DestinationList destinations={items} isLoading error={null} />);

    expect(screen.getByText('Reiseziele werden geladen …')).toBeVisible();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('zeigt einen Fehler mit „Erneut versuchen“', async () => {
    const onRetry = vi.fn();
    render(
      <DestinationList
        destinations={[]}
        isLoading={false}
        error="Der Server ist nicht erreichbar."
        onRetry={onRetry}
        errorTitle="Wishlist konnte nicht geladen werden"
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Wishlist konnte nicht geladen werden');
    await userEvent.click(screen.getByRole('button', { name: 'Erneut versuchen' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('zeigt ohne Einträge den Leerzustand mit Aktion', () => {
    render(
      <DestinationList
        destinations={[]}
        isLoading={false}
        error={null}
        emptyTitle="Deine Wishlist ist noch leer"
        emptyDescription="Merke dir Reiseziele aus dem Katalog."
        emptyAction={<button type="button">Ziele entdecken</button>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Deine Wishlist ist noch leer' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Ziele entdecken' })).toBeVisible();
  });

  it('rendert je Eintrag eine Karte mit eigener Aktionszeile', () => {
    render(
      <DestinationList
        destinations={items}
        isLoading={false}
        error={null}
        renderActions={(item) => <button type="button">{item.title} merken</button>}
      />,
    );

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Lissabon merken' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Porto merken' })).toBeVisible();
  });

  // Vor der Umstellung auf Links (`getLink` statt `onOpen`)
  // it('übergibt beim Öffnen den angeklickten Eintrag', async () => {
  //   const onOpen = vi.fn();
  //   render(
  //     <DestinationList destinations={items} isLoading={false} error={null} onOpen={onOpen} />,
  //   );
  //
  //   await userEvent.click(screen.getByRole('button', { name: 'Porto, Portugal' }));
  //   expect(onOpen).toHaveBeenCalledWith(items[1]);
  // });

  it('verlinkt die Titel über `getLink`, ohne Ziel bleibt der Titel Text', () => {
    render(
      <DestinationList
        destinations={items}
        isLoading={false}
        error={null}
        getLink={(item) => (item.id === 1 ? `/destinations/${item.id}` : undefined)}
      />,
      { wrapper: MemoryRouter },
    );

    expect(screen.getByRole('link', { name: 'Lissabon, Portugal' })).toHaveAttribute(
      'href',
      '/destinations/1',
    );
    expect(screen.queryByRole('link', { name: 'Porto, Portugal' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Porto, Portugal' })).toBeVisible();
  });
});
