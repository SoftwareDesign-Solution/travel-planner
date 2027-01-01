/**
 * Tests für die Regeln des Reisezeitraums.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { createTravelPeriodFormSchema, travelPeriodSchema } from './travel-period.schema';

/* Constants */
const TODAY = '2026-12-24';

/* Functions */

/** Meldungen einer fehlgeschlagenen Prüfung. */
function messages(result: ReturnType<typeof travelPeriodSchema.safeParse>) {
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('travelPeriodSchema', () => {
  it('nimmt einen Zeitraum über den Jahreswechsel an', () => {
    const period = { startDate: '2026-12-21', endDate: '2027-01-04' };
    expect(travelPeriodSchema.parse(period)).toEqual(period);
  });

  it('lehnt ein Enddatum am oder vor dem Startdatum ab', () => {
    for (const endDate of ['2027-04-12', '2027-04-11']) {
      const result = travelPeriodSchema.safeParse({ startDate: '2027-04-12', endDate });
      expect(messages(result)).toEqual(['Das Enddatum muss nach dem Startdatum liegen.']);
    }
  });

  it('lehnt ungültige Daten ab', () => {
    const period = { startDate: '2027-02-30', endDate: '2027-03-05' };
    expect(travelPeriodSchema.safeParse(period).success).toBe(false);
  });
});

describe('createTravelPeriodFormSchema', () => {
  const schema = createTravelPeriodFormSchema(TODAY);

  it('erlaubt einen Beginn am heutigen Tag', () => {
    expect(schema.safeParse({ startDate: TODAY, endDate: '2026-12-31' }).success).toBe(true);
  });

  it('lehnt ein Startdatum in der Vergangenheit ab', () => {
    const result = schema.safeParse({ startDate: '2026-12-23', endDate: '2026-12-31' });
    expect(messages(result)).toEqual(['Das Startdatum liegt in der Vergangenheit.']);
  });
});
