/**
 * Tests für das Trip-Schema und die Datumsregeln des Formulars.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { createTripFormSchema, type TripFormInput, tripSchema } from './trip.schema';

/* Constants */
const TODAY = '2026-12-23';

const validInput: TripFormInput = {
  wishlistId: 3,
  startDate: '2027-04-12',
  endDate: '2027-04-17',
  notes: '  Unterkunft in Alfama  ',
};

/** Fehlermeldungen je Feld, z. B. `{ endDate: ['…'] }`. */
function errorsOf(input: TripFormInput, originalStartDate?: string) {
  const result = createTripFormSchema({ today: TODAY, originalStartDate }).safeParse(input);
  const errors: Record<string, string[]> = {};
  for (const issue of result.error?.issues ?? []) {
    const field = String(issue.path[0]);
    errors[field] = [...(errors[field] ?? []), issue.message];
  }
  return errors;
}

describe('tripSchema', () => {
  it('akzeptiert eine gespeicherte Reise mit Kartendaten', () => {
    const trip = {
      id: 1,
      userId: 7,
      wishlistId: 3,
      title: 'Lissabon',
      country: 'Portugal',
      tags: ['Städtereise'],
      imageUrl: 'https://example.com/lissabon.jpg',
      price: 749,
      duration: 5,
      startDate: '2027-04-12',
      endDate: '2027-04-17',
    };
    expect(tripSchema.parse(trip)).toEqual(trip);
  });

  it('lehnt Datumswerte in einem anderen Format ab', () => {
    const result = tripSchema.shape.startDate.safeParse('12.04.2027');
    expect(result.success).toBe(false);
  });
});

describe('createTripFormSchema', () => {
  it('kürzt die Notizen und macht leere Notizen zu undefined', () => {
    const schema = createTripFormSchema({ today: TODAY });
    expect(schema.parse(validInput).notes).toBe('Unterkunft in Alfama');
    expect(schema.parse({ ...validInput, notes: '   ' }).notes).toBeUndefined();
  });

  it('verlangt Start- und Enddatum', () => {
    expect(errorsOf({ ...validInput, startDate: '', endDate: '' })).toEqual({
      startDate: ['Bitte wähle ein Startdatum.'],
      endDate: ['Bitte wähle ein Enddatum.'],
    });
  });

  it('erlaubt einen Start am heutigen Tag', () => {
    expect(errorsOf({ ...validInput, startDate: TODAY, endDate: '2026-12-27' })).toEqual({});
  });

  it('meldet einen Start in der Vergangenheit und ein Ende vor dem Start zugleich', () => {
    expect(errorsOf({ ...validInput, startDate: '2026-12-02', endDate: '2026-11-28' })).toEqual({
      startDate: ['Das Startdatum liegt in der Vergangenheit.'],
      endDate: ['Das Enddatum muss nach dem Startdatum liegen.'],
    });
  });

  it('verlangt mindestens eine Nacht (Ende am Starttag ist ungültig)', () => {
    expect(errorsOf({ ...validInput, endDate: validInput.startDate })).toEqual({
      endDate: ['Das Enddatum muss nach dem Startdatum liegen.'],
    });
  });

  it('prüft das Startdatum beim Bearbeiten nur, wenn es geändert wird', () => {
    const running = { ...validInput, startDate: '2026-12-12', endDate: '2026-12-16' };
    // Unverändert: laufende Reise bleibt bearbeitbar
    expect(errorsOf(running, '2026-12-12')).toEqual({});
    // Geändert auf einen anderen vergangenen Tag: wieder ein Fehler
    expect(errorsOf({ ...running, startDate: '2026-12-11' }, '2026-12-12')).toEqual({
      startDate: ['Das Startdatum liegt in der Vergangenheit.'],
    });
  });

  it('begrenzt die Länge der Notizen', () => {
    expect(errorsOf({ ...validInput, notes: 'x'.repeat(1001) })).toEqual({
      notes: ['Die Notizen dürfen höchstens 1000 Zeichen lang sein.'],
    });
  });
});
