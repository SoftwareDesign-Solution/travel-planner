/**
 * Tests zu `nuxt-server.stub.ts`.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/**
 * Ersatz für `nuxt/server` in den Unit-Tests (Alias in `vitest.config.mts`).
 *
 * @remarks
 * Die Server-Routen importieren `defineHandler` und die Helfer aus `nuxt/server`.
 * Die echten Helfer erwarten ein Event mit `req`, `res` und `context`. In den
 * Tests ist ein Event ein schlichtes Objekt aus {@link fakeEvent}: Body,
 * Pfad-Parameter, Statuscode und Header liegen direkt darauf.
 *
 * Nur, was die Routen nutzen, ist nachgebaut. `useRuntimeConfig` reicht an die
 * globale Funktion weiter, die ein Test mit `vi.stubGlobal` setzt.
 */

/* Imports */
import type { FakeEvent, RouteError } from './nitro-stubs';

/* Functions */

/** Wie in Nuxt: gibt den Handler unverändert zurück. */
export function defineHandler<T>(handler: T): T {
  return handler;
}

/** Alias wie in `nuxt/server`. */
export const defineEventHandler = defineHandler;

/** Fehler mit `status`, `message` und `data`, wie `createError` aus `nuxt/server`. */
export function createError(input: Omit<RouteError, 'name'>): RouteError {
  return Object.assign(new Error(input.message), input);
}

export async function readBody(event: FakeEvent): Promise<unknown> {
  return event.body;
}

/** Validator wie in Nuxt: `false` lehnt mit `400` ab, `true` übernimmt den Body. */
export async function readValidatedBody(
  event: FakeEvent,
  validate: (body: unknown) => unknown,
): Promise<unknown> {
  const result = await validate(event.body);
  if (result === false) throw createError({ status: 400, message: 'Validation failed' });
  return result === true ? event.body : (result ?? event.body);
}

/** Schema nach Standard Schema (Zod, Valibot …), wie `getValidatedQuery` es annimmt. */
interface StandardSchema {
  '~standard': {
    validate: (value: unknown) =>
      | { value: unknown; issues?: undefined }
      | { issues: ReadonlyArray<{ message: string }> }
      | Promise<{ value: unknown; issues?: undefined } | { issues: ReadonlyArray<{ message: string }> }>;
  };
}

/** Wie in Nuxt: prüft die Suchparameter, ungültige lehnt die Funktion mit `400` ab. */
export async function getValidatedQuery(
  event: FakeEvent,
  schema: StandardSchema,
): Promise<unknown> {
  const result = await schema['~standard'].validate(event.query ?? {});
  if (result.issues) {
    throw createError({
      status: 400,
      message: 'Validation failed',
      data: { issues: result.issues },
    } as Omit<RouteError, 'name'>);
  }
  return result.value;
}

export function getRouterParam(event: FakeEvent, name: string): string | undefined {
  return event.params?.[name];
}

export function setResponseStatus(event: FakeEvent, status: number): void {
  event.status = status;
}

/** Liest die Konfiguration aus `vi.stubGlobal('useRuntimeConfig', …)`. */
export function useRuntimeConfig(): unknown {
  return (globalThis as unknown as { useRuntimeConfig: () => unknown }).useRuntimeConfig();
}
