/**
 * FieldShell – gemeinsamer Rahmen für Formularfelder: Label, Feld, Hinweis, Fehler.
 *
 * @remarks
 * Vergibt eine eindeutige ID per `useId` und verknüpft Label, Feld und
 * Fehlermeldung (`htmlFor`, `aria-describedby`). Das eigentliche Feld wird über
 * eine Render-Funktion eingesetzt, damit Input, Select und Textarea denselben
 * Rahmen nutzen können.
 */

/* Imports */
import { type ReactNode, useId } from 'react';

/* Props */
export interface FieldShellProps {
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld, z. B. aus react-hook-form. */
  error?: string;
  /** Zusätzlicher Inhalt unter dem Feld, z. B. eine Passwortstärke-Anzeige. */
  hint?: ReactNode;
  /** Rendert das Feld mit ID und `aria-describedby` für die Fehlermeldung. */
  children: (id: string, describedBy?: string) => ReactNode;
}

/* Component */
export function FieldShell({ label, error, hint, children }: FieldShellProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const id = useId();

  /* Derived Values */
  const errorId = error ? `${id}-error` : undefined;

  /* Render */
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label-cap">
        {label}
      </label>

      {children(id, errorId)}

      {hint}

      {error && (
        <p id={errorId} role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
    </div>
  );
}
