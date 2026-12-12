/**
 * Eigene Cypress-Kommandos.
 *
 * @remarks
 * Neue Kommandos innerhalb von `declare global { namespace Cypress { … } }`
 * typisieren, damit sie global sichtbar sind:
 *
 * ```ts
 * declare global {
 *   namespace Cypress {
 *     interface Chainable {
 *       login(email: string, password: string): void;
 *     }
 *   }
 * }
 * ```
 *
 * @see https://on.cypress.io/custom-commands
 */

export {};
