/**
 * CopyButton – kopiert einen Text in die Zwischenablage und bestätigt das kurz.
 */

'use client';

/* Imports */
import { useEffect, useRef, useState } from 'react';

/* Constants */

/** So lange steht „Kopiert“ auf dem Button. */
const FEEDBACK_MS = 2_000;

/* Props */
export interface CopyButtonProps {
  /** Beschriftung, z. B. „JSON kopieren“. */
  label: string;
  /** Text für die Zwischenablage. */
  text: string;
}

/* Component */
export function CopyButton({ label, text }: CopyButtonProps) {
  /* State */
  const [feedback, setFeedback] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /* Effects */
  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  /* Functions / Event Handlers */
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback('Kopiert');
    } catch {
      // Ohne HTTPS oder ohne Erlaubnis gibt es keine Zwischenablage
      setFeedback('Nicht möglich');
    }
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setFeedback(null), FEEDBACK_MS);
  }

  /* Render */
  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="cursor-pointer rounded-md border border-paper/40 px-2.5 py-1 hover:border-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
    >
      {/* `aria-live` statt `role="status"`: Mit der Rolle hätte der Button keinen Namen */}
      <span aria-live="polite">{feedback ?? label}</span>
    </button>
  );
}
