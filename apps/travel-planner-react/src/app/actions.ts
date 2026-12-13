/**
 * App-Actions – Ereignisse, auf die mehrere Features reagieren.
 *
 * @remarks
 * Liegen in `src/app`, damit Features nicht voneinander abhängen: Das Auth-Feature
 * löst `sessionEnded` beim Abmelden aus, andere Slices (z. B. die Wishlist) setzen
 * sich damit zurück, ohne `@/features/auth` zu importieren. Typsicher; ein
 * Umbenennen fällt sofort als Typfehler auf.
 *
 * @workshop react-advanced
 */

/* Imports */
import { createAction } from '@reduxjs/toolkit';

/* Actions */

/** Die Sitzung ist beendet (Abmelden); alle benutzerbezogenen Daten verwerfen. */
export const sessionEnded = createAction('app/sessionEnded');
