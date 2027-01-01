/** useComparison – Reiseziele, die für einen Vergleich vorgemerkt sind. */

const ids = ref<number[]>([]);

/**
 * Liefert die vorgemerkten Reiseziele. Ein Link wie `/destinations?vergleich=1,3`
 * öffnet den Katalog mit einer fertigen Auswahl.
 */
export function useComparison() {
  const route = useRoute();

  const shared = route.query.vergleich;
  if (typeof shared === 'string' && shared) {
    ids.value = shared.split(',').map(Number).filter(Number.isInteger);
  }

  function toggle(id: number) {
    ids.value = ids.value.includes(id)
      ? ids.value.filter((entry) => entry !== id)
      : [...ids.value, id];
  }

  return { ids, toggle };
}
