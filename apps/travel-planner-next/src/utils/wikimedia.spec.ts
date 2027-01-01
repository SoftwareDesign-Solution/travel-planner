/**
 * Tests für die Erkennung von Bildern bei Wikimedia Commons.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { getCommonsPageUrl } from './wikimedia';

describe('getCommonsPageUrl', () => {
  it('leitet die Seite aus Original und verkleinerter Fassung ab', () => {
    const page = 'https://commons.wikimedia.org/wiki/File:Speicherstadt%2C_Block_P.jpg';
    for (const url of [
      'https://upload.wikimedia.org/wikipedia/commons/3/34/Speicherstadt%2C_Block_P.jpg',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Speicherstadt%2C_Block_P.jpg/960px-Speicherstadt%2C_Block_P.jpg',
    ]) {
      expect(getCommonsPageUrl(url)).toBe(page);
    }
  });

  it('liefert für andere Bilder null', () => {
    expect(getCommonsPageUrl('')).toBeNull();
    expect(getCommonsPageUrl('https://images.unsplash.com/photo-1')).toBeNull();
    expect(
      getCommonsPageUrl('https://example.org/wikipedia/commons/3/34/Speicherstadt.jpg'),
    ).toBeNull();
  });
});
