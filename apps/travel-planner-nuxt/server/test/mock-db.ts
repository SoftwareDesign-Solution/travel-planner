/**
 * Tests zu `mock-db.ts`.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/**
 * Nachgebauter Drizzle-Client für Service-Tests – ohne Datenbank.
 *
 * @remarks
 * Ersetzt `server/utils/db` in einem Test (Pfad relativ zur Spec in `server/services`):
 *
 * ```ts
 * vi.mock('../utils/db', () => import('../test/mock-db'));
 * ```
 *
 * Jeder Aufruf von `db.select`, `db.insert`, `db.update` oder `db.delete` startet
 * eine Abfrage. Ihre Methoden (`from`, `where`, `returning` …) sind `vi.fn()` und
 * geben die Abfrage zurück, damit die Kette wie bei Drizzle weiterläuft. `await`
 * liefert das nächste mit {@link mockResults} hinterlegte Ergebnis, sonst `[]`.
 *
 * Geprüft wird über die `vi.fn()`: welche Tabelle, welche Werte, welche Bedingung
 * ({@link sqlOf}). SQL wird nicht ausgeführt – ob eine Abfrage in PostgreSQL die
 * richtigen Zeilen findet, zeigen erst die E2E-Tests mit echter Datenbank.
 */

/* Imports */
import { is, SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { type Mock, vi } from 'vitest';

/* Constants */

/** Methoden, die Services an einer Abfrage aufrufen. */
const CHAIN_METHODS = [
  'from',
  'where',
  'innerJoin',
  'leftJoin',
  'orderBy',
  'limit',
  'offset',
  'for',
  'values',
  'set',
  'onConflictDoNothing',
  'returning',
] as const;

/** Übersetzt Bedingungen in SQL, Spaltennamen wie im echten Client (`casing`). */
const dialect = new PgDialect({ casing: 'snake_case' });

/* Interfaces / Types */

type ChainMethod = (typeof CHAIN_METHODS)[number];

/** Eine Abfrage: alle Methoden als `vi.fn()`, mit `await` auflösbar. */
export type MockQuery = Record<ChainMethod, Mock> & PromiseLike<unknown>;

/* State */

/** Ergebnisse der nächsten Abfragen, in der Reihenfolge der `await`. */
const results: unknown[] = [];

/** Alle Abfragen des Tests in der Reihenfolge, in der sie gestartet wurden. */
export const queries: MockQuery[] = [];

/* Functions */

/** Nächstes Ergebnis; ein `Error` wird zur Ablehnung (z. B. Verbindungsfehler). */
function nextResult(): Promise<unknown> {
  const result = results.length > 0 ? results.shift() : [];
  return result instanceof Error ? Promise.reject(result) : Promise.resolve(result);
}

/** Startet eine neue Abfrage. */
function createQuery(): MockQuery {
  const query = {} as MockQuery;
  for (const method of CHAIN_METHODS) query[method] = vi.fn(() => query);
  query.then = (onFulfilled, onRejected) => nextResult().then(onFulfilled, onRejected);
  queries.push(query);
  return query;
}

/** Ersatz für den Drizzle-Client; eine Transaktion läuft auf demselben Ersatz. */
export const db = {
  select: vi.fn(() => createQuery()),
  insert: vi.fn(() => createQuery()),
  update: vi.fn(() => createQuery()),
  delete: vi.fn(() => createQuery()),
  /** Anzahl der Zeilen; `await` liefert wie bei Abfragen das nächste Ergebnis. */
  $count: vi.fn(
    (..._args: unknown[]): PromiseLike<unknown> => ({
      then: (onFulfilled, onRejected) => nextResult().then(onFulfilled, onRejected),
    }),
  ),
  transaction: vi.fn((callback: (tx: unknown) => unknown) => callback(db)),
};

/**
 * Legt die Ergebnisse der nächsten Abfragen fest.
 *
 * @param next - Je Abfrage ein Ergebnis, z. B. `[row]` für `select`, `[]` für „nichts gefunden“
 */
export function mockResults(...next: unknown[]): void {
  results.push(...next);
}

/**
 * Übersetzt das Argument einer Methode in SQL mit Parametern.
 *
 * @param query - Abfrage aus {@link queries}
 * @param method - Methode mit einer Bedingung als Argument (Standard `where`)
 * @returns SQL-Text und Parameter, z. B. `{ sql: '"wishlist"."user_id" = $1', params: [7] }`
 */
export function sqlOf(
  query: MockQuery,
  method: ChainMethod = 'where',
): { sql: string; params: unknown[] } {
  // Bedingung ist das Argument vom Typ SQL, bei innerJoin das zweite
  const condition = query[method].mock.lastCall?.find((arg: unknown) => is(arg, SQL));
  if (!condition) throw new Error(`${method}() wurde ohne Bedingung aufgerufen.`);
  const { sql, params } = dialect.sqlToQuery(condition);
  return { sql, params };
}

/** Setzt Ergebnisse, Abfragen und Aufrufzähler zurück (in `beforeEach`). */
export function resetDb(): void {
  results.length = 0;
  queries.length = 0;
  for (const method of Object.values(db)) method.mockClear();
}
