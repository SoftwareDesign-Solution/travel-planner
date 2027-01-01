/**
 * Tests für `page` und `pageSize` in der Adresse.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { hrefFor, parsePagination } from './pagination-params';

describe('parsePagination', () => {
  it('liefert ohne Parameter die Standardwerte', () => {
    expect(parsePagination({})).toEqual({ page: 1, pageSize: 4 });
  });

  it('liest gültige Werte', () => {
    expect(parsePagination({ page: '2', pageSize: '8' })).toEqual({ page: 2, pageSize: 8 });
  });

  it.each(['abc', '', '0', '-3', '1.5', 'Infinity'])('macht aus page=%s Seite 1', (page) => {
    expect(parsePagination({ page }).page).toBe(1);
  });

  it.each(['7', '0', 'abc', '', '100'])('macht aus pageSize=%s den Standard', (pageSize) => {
    expect(parsePagination({ pageSize }).pageSize).toBe(4);
  });

  it('erlaubt pageSize=1 zum Testen der Auslassungen', () => {
    expect(parsePagination({ pageSize: '1' }).pageSize).toBe(1);
  });

  it('nimmt bei mehrfachen Parametern den ersten', () => {
    expect(parsePagination({ page: ['3', '1'] }).page).toBe(3);
  });
});

describe('hrefFor', () => {
  it('ersetzt nur die Seite und behält Filter und Seitengröße', () => {
    const href = hrefFor({ page: '1', season: 'Frühling', tags: 'Strand,Kultur', pageSize: '8' }, 2);
    const url = new URL(href, 'http://localhost');

    expect(url.pathname).toBe('/wishlist');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      season: 'Frühling',
      tags: 'Strand,Kultur',
      pageSize: '8',
      page: '2',
    });
  });

  it('lässt nicht gesetzte Parameter weg', () => {
    expect(hrefFor({ season: undefined }, 3)).toBe('/wishlist?page=3');
  });
});
