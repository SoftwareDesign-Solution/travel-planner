/**
 * Tests für die Bildsuche mit nachgebauten Antworten – ohne Internet.
 */

/* Imports */
import { afterEach, beforeEach, vi } from 'vitest';

import { searchImage } from './wikimedia.service';

vi.mock('server-only', () => ({}));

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

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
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

  it('liefert bei Fehlern null', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 429 }));
    expect(await searchImage(['Porto'], signal)).toBeNull();
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));
    expect(await searchImage(['Porto'], signal)).toBeNull();
  });
});
