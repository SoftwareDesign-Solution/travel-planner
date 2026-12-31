/**
 * FormError – formularweiter Fehler über den Feldern, z. B. „E-Mail oder Passwort ist falsch.“
 *
 * @remarks
 * Für Fehler, die keinem einzelnen Feld zugeordnet sind, meist die Meldung
 * aus einem `ApiError`. Ohne `message` wird nichts gerendert.
 *
 * Next.js: meist die Meldung, die eine Server Action zurückgibt (z. B. über
 * `useActionState`).
 */

/* Props */
export interface FormErrorProps {
  /** Anzuzeigende Meldung; leer = nichts anzeigen. */
  message?: string | null;
}

/* Component */
export function FormError({ message }: FormErrorProps) {
  /* Render */
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-lg border border-error-line bg-error-soft px-4 py-3 text-[13.5px] font-medium text-error-deep"
    >
      {message}
    </p>
  );
}
