/**
 * Tests für das Auflösen der Workshop- und Aufgaben-Marker.
 */

/* Imports */
import type { FoundExercise } from './types';

import { checkMarkerSyntax, resolveFile } from './markers';
import { parseStage } from './stages';

/* Hilfsfunktionen */

/** Löst eine Datei auf und liefert Text, Fehler und gefundene Aufgaben. */
function resolve(lines: string[], course: string, stage = 'final') {
  const errors: string[] = [];
  const found: FoundExercise[] = [];
  const text = resolveFile(lines.join('\n'), 'test.ts', course, parseStage(stage), (error) => errors.push(error.message), found);
  return { text, errors, found };
}

/* Tests */

describe('Kurs-Blöcke', () => {
  const file = [
    "/** @workshop-begin react-advanced Redux */",
    "const items = useAppSelector(selectItems)",
    "/** @workshop-end */",
    "/** @workshop-begin react-basics useEffect */",
    "// const [items, setItems] = useState([])",
    "/** @workshop-end */",
  ];

  it('behält den eigenen Kurs und entfernt die Marker', () => {
    expect(resolve(file, 'react-advanced').text).toBe('const items = useAppSelector(selectItems)');
  });

  it('kommentiert den inaktiven Kurs ein', () => {
    expect(resolve(file, 'react-basics').text).toBe('const [items, setItems] = useState([])');
  });

  it('übernimmt Blöcke eines eingeschlossenen Kurses (storybook-react → react-advanced)', () => {
    expect(resolve(file, 'storybook-react').text).toBe('const items = useAppSelector(selectItems)');
  });

  it('meldet unbekannte Kurse und offene Blöcke', () => {
    const { errors } = resolve(['/** @workshop-begin angular */', 'x'], 'react-basics');
    expect(errors).toEqual([
      'test.ts:1  unbekannter Kurs „angular“',
      'test.ts:1  @workshop-begin ohne @workshop-end',
    ]);
  });
});

describe('Aufgaben', () => {
  const file = [
    '/** @exercise-begin nuxt/03 Karte bauen */',
    '/** @solution-start */',
    'export const card = 1',
    '/** @solution-end */',
    '/** @exercise-starter',
    '// TODO: Aufgabe 3',
    '*/',
    '/** @exercise-end */',
  ];

  it('zeigt im Stand main den Starter', () => {
    expect(resolve(file, 'nuxt', 'main').text).toBe('// TODO: Aufgabe 3');
  });

  it('zeigt ab dem Stand der Aufgabe die Lösung', () => {
    expect(resolve(file, 'nuxt', 'solution-3').text).toBe('export const card = 1');
    expect(resolve(file, 'nuxt', 'solution-2').text).toBe('// TODO: Aufgabe 3');
  });

  it('zeigt Aufgaben fremder Kurse immer als Lösung', () => {
    expect(resolve(file, 'next', 'main').text).toBe('export const card = 1');
  });

  it('meldet die gefundene Aufgabe mit Titel', () => {
    expect(resolve(file, 'nuxt').found).toMatchObject([{ id: 'nuxt/03', title: 'Karte bauen', major: 3, minor: null }]);
  });

  it('löst eine Teilaufgabe erst mit ihrem Teilstand', () => {
    const subtask = file.map((line) => line.replace('nuxt/03', 'nuxt/03.2'));
    expect(resolve(subtask, 'nuxt', 'solution-3.1').text).toBe('// TODO: Aufgabe 3');
    expect(resolve(subtask, 'nuxt', 'solution-3.2').text).toBe('export const card = 1');
  });

  it('meldet ein fehlendes @solution-end', () => {
    const { errors } = resolve(['/** @exercise-begin nuxt/04 x */', '/** @solution-start */', 'y', '/** @exercise-end */'], 'nuxt');
    expect(errors).toContain('test.ts:1  Aufgabe nuxt/04: @solution-end fehlt');
  });
});

describe('Datei-Header', () => {
  it('lässt eine Datei mit fremdem @workshop weg', () => {
    expect(resolve(['/**', ' * Store', ' * @workshop react-advanced', ' */', 'x'], 'react-basics').text).toBeNull();
  });

  it('lässt eine Aufgabe als ganze Datei vor ihrem Stand weg', () => {
    const file = ['/**', ' * Kalender', ' * @exercise nuxt/21 Modul', ' */', 'x'];
    expect(resolve(file, 'nuxt', 'solution-20').text).toBeNull();
    expect(resolve(file, 'nuxt', 'solution-21').text).toBe(['/**', ' * Kalender', ' */', 'x'].join('\n'));
  });
});

describe('Tippfehler in Markern', () => {
  const errorsOf = (lines: string[]) => {
    const errors: string[] = [];
    resolveFile(lines.join('\n'), 'apps/travel-planner-next/src/page.tsx', 'next', parseStage('main'), (error) => errors.push(error.message), []);
    return errors;
  };

  it('meldet einen Kurs, der nicht zur App gehört', () => {
    const message = 'Kurs „react-basics“ gehört nicht zu travel-planner-next (next)';
    expect(errorsOf(['/**', ' * Seite', ' * @exercise react-basics/01.2 Seite', ' */'])).toEqual([
      `apps/travel-planner-next/src/page.tsx:3  ${message}`,
    ]);
    expect(errorsOf(['/** @workshop-begin react-basics x */', '/** @workshop-end */'])).toEqual([
      `apps/travel-planner-next/src/page.tsx:1  ${message}`,
    ]);
  });

  it('meldet ein doppeltes @exercise-starter', () => {
    const lines = [
      '/** @exercise-begin next/01 Seite */',
      '/** @solution-start */',
      '/** @solution-end */',
      '/** @exercise-starter',
      '/** @exercise-starter',
      '*/',
      '/** @exercise-end */',
    ];
    expect(errorsOf(lines)).toEqual(['apps/travel-planner-next/src/page.tsx:5  Aufgabe next/01: Marker im Starter']);
  });
});

describe('Schreibweise der Marker', () => {
  it.each([
    '/** @solution-start */',
    '/* @solution-end */',
    '  {/* @exercise-begin next/01 Titel */}',
    '<!-- @workshop-end -->',
    '/** @exercise-starter',
    '{/* @exercise-starter return null */}',
    '/** @exercise-starter return null',
    ' * @workshop next',
    '/** @workshop react-advanced */',
    ' * @exercise next/01.2 Titel',
    ' * Der Marker `@solution-start` leitet die Lösung ein.',
    "import x from '@workshop/ui';",
  ])('akzeptiert %s', (line) => {
    expect(checkMarkerSyntax(line)).toBeNull();
  });

  it.each([
    ['/** @solution-start *', '@solution-start: Kommentar nicht geschlossen, „*/“ fehlt am Zeilenende'],
    ['/** @solution-start', '@solution-start: Kommentar nicht geschlossen, „*/“ fehlt am Zeilenende'],
    ['/** @exercise-starter return null *', '@exercise-starter: Kommentar nicht geschlossen, „*/“ fehlt am Zeilenende'],
    ['{/* @solution-end */', '@solution-end: Zeile muss mit „*/}“ enden'],
    ['/** @solution-end */ x', '@solution-end: Zeile muss mit „*/“ enden'],
    ['<!-- @solution-end -', '@solution-end: Kommentar nicht geschlossen, „-->“ fehlt am Zeilenende'],
    ['** @solution-end */', '@solution-end: Kommentar nicht richtig geöffnet oder Marker nicht allein in der Zeile'],
    ['const a = 1; /** @solution-end */', '@solution-end: Kommentar nicht richtig geöffnet oder Marker nicht allein in der Zeile'],
    ['/** @solution-stat */', 'unbekannter Marker „@solution-stat“'],
    ['/** @exercise-beginn next/01 x */', 'unbekannter Marker „@exercise-beginn“'],
    [' * @exercise', '@exercise: Angabe fehlt (<kurs>/<nr> <titel>)'],
    ['// @workshop next', '@workshop: gehört in den Datei-Header (Zeile mit „ * “)'],
  ])('meldet %s', (line, message) => {
    expect(checkMarkerSyntax(line)).toBe(message);
  });

  it('meldet nur den Schreibfehler, nicht seine Folgefehler', () => {
    const { errors } = resolve(['/** @exercise-begin nuxt/04 x */', '/** @solution-start *', 'y', '/** @solution-end */', '/** @exercise-end */'], 'nuxt');
    expect(errors).toEqual(['test.ts:2  @solution-start: Kommentar nicht geschlossen, „*/“ fehlt am Zeilenende']);
  });
});
