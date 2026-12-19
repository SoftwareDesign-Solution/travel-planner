/**
 * Tests für das Formularschema der Wishlist.
 */

/* Imports */
import { type WishlistFormInput, wishlistFormSchema, wishlistSchema } from './wishlist.schema';

/* Constants */
const validInput: WishlistFormInput = {
  title: 'Gardasee',
  country: 'Italien',
  description: 'Segeln, Radfahren und Eis am Ufer.',
  season: 'Sommer',
  tags: 'See, Sport, see,  Sport , Kulinarik',
  price: 690,
  duration: 5,
  durationMax: undefined,
  imageUrl: 'https://example.com/garda.jpg',
};

describe('wishlistFormSchema', () => {
  it('wandelt Tags in eine Liste ohne Leerzeichen und Doppelte um', () => {
    expect(wishlistFormSchema.parse(validInput).tags).toEqual(['See', 'Sport', 'see', 'Kulinarik']);
  });

  it('meldet einen leeren Preis auf Deutsch', () => {
    const result = wishlistFormSchema.safeParse({ ...validInput, price: Number.NaN });
    expect(result.error?.issues[0]?.message).toBe('Bitte gib einen Preis ein.');
  });

  it('prüft die Höchstdauer auch, wenn andere Felder noch leer sind', () => {
    const result = wishlistFormSchema.safeParse({
      ...validInput,
      title: '',
      duration: 7,
      durationMax: 5,
    });
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toContain('title');
    expect(paths).toContain('durationMax');
  });

  it('verlangt eine Höchstdauer über der Dauer', () => {
    const result = wishlistFormSchema.safeParse({ ...validInput, durationMax: 5 });
    expect(result.error?.issues[0]?.path).toEqual(['durationMax']);
    expect(wishlistFormSchema.safeParse({ ...validInput, durationMax: 7 }).success).toBe(true);
  });
});

describe('wishlistSchema', () => {
  it('akzeptiert eigene Einträge ohne slug, details und destinationId', () => {
    const { tags, ...rest } = wishlistFormSchema.parse(validInput);
    expect(wishlistSchema.safeParse({ ...rest, tags, id: 1, userId: 7 }).success).toBe(true);
  });
});
