/**
 * Komponententests für DestinationFilters (v-model über `update:modelValue`).
 *
 * @workshop nuxt
 * @exercise nuxt/25.2 Suchkomponente automatisiert testen\Filterleiste testen
 */

/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '#shared/schemas/destination-filter.schema';

import DestinationFilters from './DestinationFilters.vue';

/* Helpers */

/** Montiert die Filter mit einem Ausgangsfilter und den Tags „Strand“ und „Kultur“. */
function mountFilters(filter: Partial<DestinationFilter> = {}) {
  return mountSuspended(DestinationFilters, {
    props: {
      modelValue: { ...DEFAULT_DESTINATION_FILTER, tags: [], ...filter },
      availableTags: ['Strand', 'Kultur'],
    },
  });
}

/** Letzter gemeldeter Filter. */
function lastFilter(wrapper: Awaited<ReturnType<typeof mountFilters>>): DestinationFilter {
  const events = wrapper.emitted<[DestinationFilter]>('update:modelValue') ?? [];
  return events.at(-1)![0];
}

describe('DestinationFilters', () => {
  it('meldet die Suche als neuen Filter', async () => {
    const wrapper = await mountFilters();

    await wrapper.get('input[type="search"]').setValue('see');

    expect(lastFilter(wrapper).search).toBe('see');
  });

  it('wählt Tags an und wieder ab', async () => {
    const wrapper = await mountFilters({ tags: ['Kultur'] });
    const chips = wrapper.findAll('[aria-label="Nach Tags filtern"] button');

    expect(chips[1]?.attributes('aria-pressed')).toBe('true');
    await chips[0]?.trigger('click');
    expect(lastFilter(wrapper).tags).toEqual(['Kultur', 'Strand']);
  });

  it('schaltet die Sortierrichtung um', async () => {
    const wrapper = await mountFilters();

    await wrapper.get('button[aria-label^="Sortierrichtung"]').trigger('click');

    expect(lastFilter(wrapper).sortDirection).not.toBe(DEFAULT_DESTINATION_FILTER.sortDirection);
  });
});
