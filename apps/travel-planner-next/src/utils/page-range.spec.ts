/**
 * Tests für Seitenzahlen und Trefferbereich der Pagination.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { pageRange, resultRange } from './page-range';

describe('pageRange', () => {
  it('zeigt bei wenigen Seiten alle', () => {
    expect(pageRange(1, 1)).toEqual([1]);
    expect(pageRange(2, 3)).toEqual([1, 2, 3]);
    expect(pageRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('kürzt in der Mitte auf beiden Seiten', () => {
    expect(pageRange(6, 12)).toEqual([1, '…', 5, 6, 7, '…', 12]);
  });

  it('kürzt am Anfang nur rechts', () => {
    expect(pageRange(1, 12)).toEqual([1, 2, 3, 4, 5, '…', 12]);
    expect(pageRange(4, 12)).toEqual([1, 2, 3, 4, 5, '…', 12]);
  });

  it('kürzt am Ende nur links', () => {
    expect(pageRange(9, 12)).toEqual([1, '…', 8, 9, 10, 11, 12]);
    expect(pageRange(12, 12)).toEqual([1, '…', 8, 9, 10, 11, 12]);
  });

  it('berücksichtigt die Anzahl der Nachbarn', () => {
    expect(pageRange(10, 20, 2)).toEqual([1, '…', 8, 9, 10, 11, 12, '…', 20]);
  });
});

describe('resultRange', () => {
  it('liefert den Bereich der Seite', () => {
    expect(resultRange(1, 4, 12)).toBe('1–4');
    expect(resultRange(2, 4, 12)).toBe('5–8');
  });

  it('endet auf der letzten Seite beim letzten Treffer', () => {
    expect(resultRange(2, 8, 12)).toBe('9–12');
  });

  it('nennt einen einzelnen Treffer nur einmal', () => {
    expect(resultRange(6, 1, 12)).toBe('6');
    expect(resultRange(1, 4, 0)).toBe('0');
  });
});
