/**
 * Tests für die Berechnung ohne KI, mit dem echten Katalog aus dem Seed.
 *
 * @remarks
 * Das Beispiel ist das aus dem Mockup (`docs/mockup/ki-3-entwickleransicht.png`):
 * Wishlist mit Kyoto, Norwegischen Fjorden und Edinburgh, Reise über Neujahr.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Wishlist } from '#shared/schemas/wishlist.schema';

import { destinationSchema } from '#shared/schemas/destination.schema';
import { assessmentSchema, suggestDebugSchema } from '#shared/schemas/suggestion.schema';

import type { SuggestContext } from './types';

import { getTopTags } from '../../utils/top-tags';
import { rulesProvider } from './rules';

/* Constants */
const SEED_FILE = join(import.meta.dirname, '../../db/seed/destinations.json');
const CATALOG = destinationSchema.array().parse(JSON.parse(readFileSync(SEED_FILE, 'utf8')));

/* Functions */

/** Wishlist aus Katalogzielen. */
function wishlistOf(...ids: number[]): Wishlist[] {
  return ids.map((id) => {
    const destination = CATALOG.find((item) => item.id === id);
    if (!destination) throw new Error(`Reiseziel ${id} fehlt im Seed`);
    return { ...destination, id: 100 + id, destinationId: id, userId: 1 };
  });
}

/** Führt die Berechnung aus und teilt das Ergebnis in Treffer und Rechenweg. */
async function run(context: Partial<SuggestContext> = {}) {
  const wishlist = context.wishlist ?? wishlistOf(4, 7, 12);
  const events = rulesProvider.suggest(
    {
      mode: 'database',
      catalog: CATALOG,
      topTags: getTopTags(wishlist),
      period: { startDate: '2026-12-21', endDate: '2027-01-04' },
      ...context,
      wishlist,
    },
    new AbortController().signal,
  );

  const hits = [];
  let debug;
  for await (const event of events) {
    if (event.type === 'existing') hits.push(event);
    if (event.type === 'diagnostics') debug = event.diagnostics.debug;
  }
  if (debug?.kind !== 'rules') throw new Error('Rechenweg fehlt');
  return { hits, debug };
}

describe('rulesProvider', () => {
  it('rechnet wie im Mockup', async () => {
    const { hits, debug } = await run();

    expect(debug.rows.map(({ title, total }) => [title, total])).toEqual([
      ['Marrakesch', 7],
      ['Lissabon', 7],
      ['New York City', 7],
      ['Kapstadt', 6.5],
      ['Patagonien', 6],
      ['Bali', 5.5],
      ['Reykjavík und Südisland', 5],
      ['Kreta', 2.5],
      ['Amalfiküste', 1],
    ]);
    expect(debug.rows[1]).toMatchObject({ season: 3, tags: 3, similarTo: 'Edinburgh' });
    expect(debug.rows[8]?.note).toBe('! Reisezeit');
    expect(debug.excluded).toEqual(['Kyoto', 'Norwegische Fjorde', 'Edinburgh']);
    expect(debug.formula).toContain('Ø Reisezeit (Dez, Jan)');

    expect(hits.map((hit) => hit.destinationId)).toEqual([9, 1, 6]);
    expect(hits[0]?.assessment).toEqual({
      fit: 'sehr gut',
      matches: ['Dez/Jan: gute Reisezeit', 'Kultur', 'Städtereise'],
      warnings: [],
      reason:
        'Dez/Jan ist dort gute Reisezeit. Passt mit Kultur und Städtereise zu deinen häufigsten Typen.',
    });
  });

  it('warnt vor schlechter Reisezeit und zu langer Dauer', async () => {
    const others = CATALOG.filter(({ id }) => ![2, 11].includes(id)).map(({ id }) => id);
    const { hits } = await run({
      period: { startDate: '2026-12-21', endDate: '2026-12-28' },
      exclude: { destinationIds: others },
    });

    expect(hits.map((hit) => [hit.destinationId, hit.assessment.warnings])).toEqual([
      [11, ['16 Tage – länger als dein Zeitraum']],
      [2, ['Dez: schlechte Reisezeit', '8 Tage – länger als dein Zeitraum']],
    ]);
  });

  it('schlägt gezeigte Ziele nicht noch einmal vor', async () => {
    const { hits } = await run({ exclude: { destinationIds: [9, 1, 6] } });
    expect(hits.map((hit) => hit.destinationId)).toEqual([8, 11, 5]);
  });

  it('lässt die Reisezeit ohne Zeitraum außen vor', async () => {
    const { hits, debug } = await run({ period: null });

    expect(new Set(debug.rows.map((row) => row.season))).toEqual(new Set([3]));
    expect(hits.map((hit) => hit.destinationId)).toEqual([1, 6, 9]);
    for (const { assessment } of hits) {
      expect(assessment.matches.join()).not.toContain('Reisezeit');
      expect(assessment.warnings).toEqual([]);
    }
  });

  it('kommt mit leerer Wishlist und ausgeschöpftem Katalog zurecht', async () => {
    expect((await run({ wishlist: [] })).hits).toHaveLength(3);
    const allIds = CATALOG.map(({ id }) => id);
    expect((await run({ exclude: { destinationIds: allIds } })).hits).toEqual([]);
  });

  it('entspricht den Schemas der Antwort, auch bei sehr langen Titeln', async () => {
    const wishlist = wishlistOf(4, 7, 12).map((entry) => ({ ...entry, title: 'x'.repeat(200) }));
    const { hits, debug } = await run({ wishlist });
    for (const hit of hits) assessmentSchema.parse(hit.assessment);
    suggestDebugSchema.parse(debug);
  });
});
