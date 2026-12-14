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
