/**
 * Komponententests für DestinationCard.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { h } from 'vue';

// Vorher: Utils in der App, jetzt im Layer `ui` (Phase 11b)
// import { formatDuration } from '~/utils/format-duration';
// import { formatPrice } from '~/utils/format-price';
import { formatDuration } from '#layers/ui/app/utils/format-duration';
import { formatPrice } from '#layers/ui/app/utils/format-price';

import DestinationCard from './DestinationCard.vue';

/* Constants */

const DESTINATION = {
  title: 'Kyoto',
  country: 'Japan',
  description: 'Tempel, Gärten und Teehäuser in der alten Kaiserstadt.',
  season: 'Frühling' as const,
  tags: ['Kultur', 'Städtereise', 'Kulinarik', 'Tempel'],
  price: 1890,
  duration: 7,
  durationMax: 10,
  imageUrl: 'https://images.unsplash.com/photo-1',
};

describe('DestinationCard', () => {
  it('zeigt Titel, Land, Preis und Dauer', async () => {
    const wrapper = await mountSuspended(DestinationCard, { props: { destination: DESTINATION } });

    expect(wrapper.get('h3').text()).toBe('Kyoto, Japan');
    expect(wrapper.text()).toContain(formatPrice(1890, { from: true }));
    expect(wrapper.text()).toContain(formatDuration(7, 10));
  });

  it('zeigt ohne Bild nur das Streifenmuster', async () => {
    const withImage = await mountSuspended(DestinationCard, { props: { destination: DESTINATION } });
    const withoutImage = await mountSuspended(DestinationCard, {
      props: { destination: { ...DESTINATION, imageUrl: '' } },
    });

    expect(withImage.find('img').exists()).toBe(true);
    expect(withoutImage.find('img').exists()).toBe(false);
    expect(withoutImage.find('.slot').exists()).toBe(true);
  });

  it('zeigt höchstens drei Tags', async () => {
    const wrapper = await mountSuspended(DestinationCard, { props: { destination: DESTINATION } });

    expect(wrapper.findAll('[aria-label="Tags"] li').map((tag) => tag.text())).toEqual([
      'Kultur',
      'Städtereise',
      'Kulinarik',
    ]);
  });

  it('verlinkt den Titel nur mit `to`', async () => {
    const withLink = await mountSuspended(DestinationCard, {
      props: { destination: DESTINATION, to: '/destinations/kyoto' },
    });
    const withoutLink = await mountSuspended(DestinationCard, {
      props: { destination: DESTINATION },
    });

    expect(withLink.get('h3 a').attributes('href')).toBe('/destinations/kyoto');
    expect(withoutLink.find('h3 a').exists()).toBe(false);
  });

  it('rendert die Aktionszeile aus dem Slot', async () => {
    const wrapper = await mountSuspended(DestinationCard, {
      props: { destination: DESTINATION },
      slots: { actions: () => h('button', 'Zur Wishlist') },
    });

    expect(wrapper.get('button').text()).toBe('Zur Wishlist');
  });
});
