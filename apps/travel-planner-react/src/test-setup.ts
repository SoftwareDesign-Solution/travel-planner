/**
 * Test-Setup – wird vor jeder Testdatei geladen (Vitest `setupFiles`).
 *
 * @remarks
 * Ergänzt `expect` um DOM-Matcher wie `toBeVisible` oder `toHaveValue`
 * (`@testing-library/jest-dom`). Das Aufräumen nach jedem Test übernimmt die
 * React Testing Library automatisch, weil Vitest mit `globals: true` läuft.
 */

/* Imports */
import '@testing-library/jest-dom/vitest';

/* Polyfills */
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
