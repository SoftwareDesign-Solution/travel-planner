/**
 * Tests für die Bildsuche mit nachgebauten Antworten – ohne Internet.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { afterEach, beforeEach, vi } from 'vitest';

import { findDestinationImage, findPlaceImages, searchImage } from './wikimedia.service';

vi.mock('server-only', () => ({}));
// Pausen zwischen den Versuchen überspringen
vi.mock('node:timers/promises', () => ({ setTimeout: async () => undefined }));

/* Constants */
const { signal } = new AbortController();
const fetchMock = vi.fn<typeof fetch>();

/* Functions */

/** Treffer wie in der Antwort von Wikimedia. */
function page(index: number, title: string, width: number, height: number) {
  const thumburl = `https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/${index}.jpg/960px-${index}.jpg?utm_source=x`;
  return { index, title: `File:${title}`, imageinfo: [{ width, height, thumburl }] };
}

/** Antwort mit Treffern. */
const answer = (...pages: ReturnType<typeof page>[]) =>
  Response.json(pages.length > 0 ? { query: { pages } } : { batchcomplete: true });

/** So antwortet die überlastete Suche: Fehler mit Status 200. */
const busy = () => Response.json({ error: { code: 'cirrussearch-too-busy-error' } });

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe('searchImage', () => {
  it('nimmt den besten Treffer, der ein Foto im Querformat ist', async () => {
    fetchMock.mockResolvedValue(
      answer(
        page(5, 'Speicherstadt.jpg', 3000, 2000),
        page(1, 'Panorama.jpg', 5600, 1600),
        page(2, 'Löwe mit Wappen.jpg', 3000, 2000),
        page(3, 'Turm.jpg', 2000, 3000),
        page(4, 'Wasserschloss.jpg', 3000, 2000),
      ),
    );
    expect(await searchImage(['Speicherstadt Hamburg'], signal)).toBe(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/4.jpg/960px-4.jpg',
    );

    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('gsrsearch=Speicherstadt+Hamburg+filetype%3Abitmap');
    expect(options?.headers).toMatchObject({ 'User-Agent': expect.stringContaining('https://') });
  });

  it('versucht den nächsten Suchbegriff, wenn nichts passt', async () => {
    fetchMock
      .mockResolvedValueOnce(answer())
      .mockResolvedValueOnce(answer(page(1, 'Porto.jpg', 3000, 2000)));
    expect(await searchImage(['Porto xyz', 'Porto'], signal)).toContain('/1.jpg/');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fragt noch einmal, wenn die Suche überlastet ist', async () => {
    fetchMock
      .mockResolvedValueOnce(busy())
      .mockResolvedValueOnce(answer(page(1, 'Kolosseum.jpg', 3000, 2000)));
    expect(await searchImage(['Kolosseum Rom'], signal)).toContain('/1.jpg/');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('gibt nach dem zweiten Versuch auf und meldet es im Log', async () => {
    fetchMock.mockImplementation(async () => busy());
    expect(await searchImage(['Kolosseum Rom', 'Kolosseum'], signal)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(console.warn).toHaveBeenCalledWith(
      'Bildsuche „Kolosseum Rom“:',
      'cirrussearch-too-busy-error',
    );
  });

  it('liefert bei Fehlern null', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }));
    expect(await searchImage(['Porto'], signal)).toBeNull();
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));
    expect(await searchImage(['Porto'], signal)).toBeNull();
  });
});

describe('findPlaceImages', () => {
  const ROME = { latitude: 41.9, longitude: 12.5 };

  /** Eintrag bei Wikidata mit Fotos und Lage. */
  function entity(photos: [file: string, rank: string][], position: typeof ROME | null = ROME) {
    return {
      claims: {
        P18: photos.map(([value, rank]) => ({ rank, mainsnak: { datavalue: { value } } })),
        ...(position && { P625: [{ mainsnak: { datavalue: { value: position } } }] }),
      },
    };
  }

  /** Datei bei Commons. */
  function file(name: string, width = 3000, height = 2000) {
    const thumburl = `https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/${name}/500px-${name}?utm_source=x`;
    return { title: `File:${name}`, imageinfo: [{ width, height, thumburl }] };
  }

  /** Antwortet je nach API; die Suche ist immer überlastet. */
  function mockApis(articles: object, entities: object, files: object[]) {
    fetchMock.mockImplementation(async (input) => {
      const { hostname, searchParams } = new URL(String(input));
      if (hostname === 'de.wikipedia.org') return Response.json({ query: articles });
      if (hostname === 'www.wikidata.org') return Response.json({ entities });
      if (searchParams.has('gsrsearch')) return busy();
      return Response.json({ query: { pages: files } });
    });
  }

  const articlePage = (title: string, id?: string) => ({
    title,
    ...(id && { pageprops: { wikibase_item: id } }),
  });

  it('findet Fotos zu mehreren Orten mit drei Anfragen und behält die Reihenfolge', async () => {
    mockApis(
      {
        redirects: [{ from: 'Fontana di Trevi', to: 'Trevi-Brunnen' }],
        pages: [
          articlePage('Gibt es nicht'),
          articlePage('Trevi-Brunnen', 'Q2'),
          articlePage('Kolosseum', 'Q1'),
        ],
      },
      {
        Q1: entity([
          ['Alt.jpg', 'deprecated'],
          ['Innen.jpg', 'normal'],
          ['Kolosseum.jpg', 'preferred'],
        ]),
        Q2: entity([
          ['Hoch.jpg', 'normal'],
          ['Trevi.jpg', 'normal'],
        ]),
      },
      [file('Trevi.jpg'), file('Hoch.jpg', 2000, 3000), file('Innen.jpg'), file('Kolosseum.jpg')],
    );

    const images = await findPlaceImages(
      ['Kolosseum', 'Gibt es nicht', 'Fontana di Trevi'],
      ROME,
      signal,
      { imageWidth: 500 },
    );
    expect(images).toEqual([
      expect.stringMatching(/500px-Kolosseum\.jpg$/),
      null,
      expect.stringMatching(/500px-Trevi\.jpg$/),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('zerlegt Namen mit mehreren Orten', async () => {
    mockApis(
      {
        pages: [
          articlePage('Vatikan & Petersdom'),
          articlePage('Vatikan', 'Q1'),
          articlePage('Petersdom', 'Q2'),
          articlePage('Trevi-Brunnen', 'Q3'),
        ],
      },
      {
        // Begriffsklärung: ohne Foto und Lage
        Q1: { claims: [] },
        Q2: entity([['Petersdom.jpg', 'normal']]),
        Q3: entity([['Trevi.jpg', 'normal']]),
      },
      [file('Petersdom.jpg'), file('Trevi.jpg')],
    );
    const places = ['Vatikan & Petersdom', 'Trevi-Brunnen (Fontana di Trevi)'];
    expect(await findPlaceImages(places, ROME, signal)).toEqual([
      expect.stringMatching(/Petersdom\.jpg$/),
      expect.stringMatching(/Trevi\.jpg$/),
    ]);
    // Bindestriche ohne Leerzeichen gehören zum Namen
    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get('titles')).toBe(
      'Vatikan & Petersdom|Vatikan|Petersdom|Trevi-Brunnen (Fontana di Trevi)|Trevi-Brunnen|Fontana di Trevi',
    );
  });

  it('sucht zuerst den Artikel mit dem Ort im Namen', async () => {
    mockApis(
      {
        pages: [articlePage('Pantheon', 'Q1'), articlePage('Pantheon (Rom)', 'Q2')],
      },
      {
        // Kommt in der Antwort zuerst und passt auch, ist aber der ungenauere Name
        Q1: entity([['Begriff.jpg', 'normal']]),
        Q2: entity([['Pantheon.jpg', 'normal']]),
      },
      [file('Begriff.jpg'), file('Pantheon.jpg')],
    );
    expect(await findPlaceImages(['Pantheon', 'Rom'], ROME, signal, { town: 'Rom' })).toEqual([
      expect.stringMatching(/Pantheon\.jpg$/),
      null,
    ]);
    const [url] = fetchMock.mock.calls[0];
    expect(new URL(String(url)).searchParams.get('titles')).toBe('Pantheon (Rom)|Pantheon|Rom');
  });

  it('nimmt ein Hochformat nur, wenn es erlaubt ist und kein Querformat gibt', async () => {
    mockApis(
      { pages: [articlePage('Vatikanische Museen', 'Q1'), articlePage('Kolosseum', 'Q2')] },
      {
        Q1: entity([['Eingang.jpg', 'normal']]),
        Q2: entity([
          ['Hoch.jpg', 'preferred'],
          ['Quer.jpg', 'normal'],
        ]),
      },
      [file('Eingang.jpg', 1536, 2048), file('Hoch.jpg', 1536, 2048), file('Quer.jpg')],
    );
    const places = ['Vatikanische Museen', 'Kolosseum'];
    const quer = expect.stringMatching(/Quer\.jpg$/);
    expect(await findPlaceImages(places, ROME, signal)).toEqual([null, quer]);
    expect(await findPlaceImages(places, ROME, signal, { allowPortrait: true })).toEqual([
      expect.stringMatching(/Eingang\.jpg$/),
      quer,
    ]);
  });

  it('übergeht Begriffe ohne Lage und gleichnamige Orte woanders', async () => {
    mockApis(
      { pages: [articlePage('Altstadt', 'Q1'), articlePage('Ribeira', 'Q2')] },
      {
        Q1: entity([['Schild.jpg', 'normal']], null),
        Q2: entity([['Ribeira.jpg', 'normal']], { latitude: 42.5, longitude: -9 }),
      },
      [file('Schild.jpg'), file('Ribeira.jpg')],
    );
    expect(await findPlaceImages(['Altstadt', 'Ribeira'], ROME, signal)).toEqual([null, null]);
  });

  it('liefert bei Fehlern für jeden Ort null', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    expect(await findPlaceImages(['Rom', 'Kolosseum'], ROME, signal)).toEqual([null, null]);
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it('nimmt für ein Ziel ohne passendes Foto das eines Höhepunkts, ohne zu suchen', async () => {
    mockApis(
      { pages: [articlePage('Rom', 'Q1'), articlePage('Kolosseum', 'Q2')] },
      { Q1: entity([['Rome Montage.jpg', 'normal']]), Q2: entity([['Kolosseum.jpg', 'normal']]) },
      [file('Rome Montage.jpg'), file('Kolosseum.jpg')],
    );
    const imageUrl = await findDestinationImage(
      { places: ['Rom', 'Kolosseum'], near: ROME, queries: ['Rom Italien'] },
      signal,
    );
    expect(imageUrl).toMatch(/Kolosseum\.jpg$/);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
