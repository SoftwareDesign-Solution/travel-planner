/**
 * Modal – barrierefreier Dialog auf Basis des nativen `<dialog>`-Elements.
 *
 * @remarks
 * `showModal()` übernimmt, was ein eigener Dialog sonst mühsam nachbauen muss:
 * Fokus bleibt im Dialog, Escape schließt, der Hintergrund ist für Tastatur und
 * Screenreader gesperrt, das Element liegt im Top Layer über allem. Geschlossen
 * wird über `onClose` (Escape, Schließen-Button, Klick auf den Hintergrund);
 * Escape behandelt die Komponente selbst, damit es auch mit `userEvent` in Tests
 * funktioniert und `onClose` genau einmal aufgerufen wird. Der Inhalt wird nur
 * bei geöffnetem Dialog gerendert, damit Formulare jedes Mal leer starten.
 *
 * Advanced: Der Dialog wird per `createPortal` direkt in `document.body`
 * gerendert (Basics-Variante ohne Portal auskommentiert, siehe unten).
 *
 * Next.js: Client-Komponente. Client-Komponenten werden zuerst auf dem Server
 * gerendert, dort gibt es kein `document` – `createPortal(…, document.body)`
 * würde scheitern. `useIsClient` liefert beim Server-Rendern und beim
 * Hydrieren `false`, danach `true`; erst dann wird der Dialog gerendert.
 *
 * Ab Phase 11a gibt es den Dialog auch als Seitenpanel (`placement="side"`): rechts
 * angedockt und so hoch wie das Fenster. Kopf und `footer` bleiben stehen, nur der
 * Inhalt dazwischen scrollt. Verhalten und Bedienung sind gleich.
 */

'use client';

/* Imports */
import { type ReactNode, useEffect, useId, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

/* Functions */

/** Nichts zu abonnieren: Der Wert ändert sich nach dem Hydrieren nicht mehr. */
// Vorher: `() => () => {}` (leere Funktion, ESLint no-empty-function)
const subscribe = () => () => undefined;

/**
 * `true` im Browser, `false` beim Server-Rendern und beim Hydrieren.
 *
 * @remarks
 * `useSyncExternalStore` nimmt beim Hydrieren den Server-Wert, damit das HTML
 * übereinstimmt, und rendert danach mit dem Browser-Wert neu – ohne `useEffect`
 * mit `setState`.
 */
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/* Constants */

/** Klassen des `<dialog>` je Platzierung. */
const DIALOG_CLASSES = {
  center:
    'm-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] rounded-xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50',
  // `open:flex` statt `flex`: Sonst wäre auch der geschlossene Dialog sichtbar.
  // `max-h`/`max-w` heben die Grenzen auf, die Browser für <dialog> vorgeben.
  side: 'm-0 ml-auto h-dvh max-h-dvh w-[min(500px,100vw)] max-w-none flex-col border-0 border-l border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/25 open:flex',
};

/* Props */
export interface ModalProps {
  /** Dialog geöffnet. */
  open: boolean;
  /** Wird beim Schließen aufgerufen (Escape, Schließen-Button, Hintergrund). */
  onClose: () => void;
  /** Überschrift, zugleich zugänglicher Name des Dialogs. */
  title: string;
  /** Inhalt, z. B. ein Formular. */
  children: ReactNode;
  /** Mittig (Standard) oder als Seitenpanel rechts. */
  placement?: 'center' | 'side';
  /** Zeile unter der Überschrift. */
  subtitle?: string;
  /** Bereich unter dem Inhalt, der beim Scrollen stehen bleibt; für das Seitenpanel gedacht. */
  footer?: ReactNode;
}

/* Component */
export function Modal({
  open,
  onClose,
  title,
  children,
  placement = 'center',
  subtitle,
  footer,
}: ModalProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isClient = useIsClient();

  /* Effects */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Den nativen Dialog mit dem React-Zustand abgleichen
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  /* Render */
  const dialog = (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Vorher: natives `close`-Ereignis. Escape aus Tests (`userEvent.keyboard`) ist aber kein
      // echtes Tastaturereignis – der Browser schließt den Dialog dabei nicht, `close` kam nie.
      // Außerdem feuert `close` auch, wenn der Effekt den Dialog nach `open = false` schließt,
      // `onClose` lief dann doppelt.
      // // Escape löst `cancel` und danach `close` aus; beides landet hier
      // onClose={onClose}
      onKeyDown={(event) => {
        // Escape selbst behandeln: natives Schließen verhindern und genau einmal `onClose`
        // melden; die Eltern-Komponente schließt den Dialog dann über `open`
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
      // Liegt der Fokus nicht im Dialog (z. B. weil der geklickte Button verschwunden ist), kommt
      // `keydown` hier nicht an und der Browser schließt den Dialog bei Escape selbst. Er meldet das
      // vorher mit `cancel`; ohne diese Behandlung bliebe `open` auf `true` stehen.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Klick auf den abgedunkelten Hintergrund trifft das <dialog> selbst
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // Vor Phase 11a: nur mittig
      // className="m-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] rounded-xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50"
      className={DIALOG_CLASSES[placement]}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-line px-6 py-5">
        {/* Vor Phase 11a: ohne Unterzeile
        <h2 id={titleId} className="font-display text-3xl">
          {title}
        </h2>
        */}
        <div>
          <h2 id={titleId} className="font-display text-3xl">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-[13.5px] text-ink-soft">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dialog schließen"
          className="focus-ring grid size-9 cursor-pointer place-items-center rounded-full text-xl text-ink-mute hover:bg-shell hover:text-ink"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      {placement === 'side' ? (
        // `tabIndex`: Ohne Fokus ließe sich der Bereich nicht mit der Tastatur scrollen.
        // `relative`: Texte mit `sr-only` sind absolut positioniert. Ohne diesen Bezug lägen sie
        // außerhalb des Scrollbereichs und der Dialog bekäme einen zweiten Scrollbalken
        <div
          tabIndex={0}
          role="region"
          aria-labelledby={titleId}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal"
        >
          {open && children}
        </div>
      ) : (
        <div className="px-6 py-6">{open && children}</div>
      )}

      {open && footer && <div className="shrink-0">{footer}</div>}
    </dialog>
  );

  // Basics: Dialog dort rendern, wo die Komponente steht. Funktioniert, weil
  // showModal() den Dialog ohnehin in den Top Layer über alle Inhalte legt.
  // return dialog;

  // Advanced: per Portal direkt in <body> rendern. Der Dialog hängt so nicht
  // mehr im DOM des Headers (CSS wie overflow, transform oder z-index der
  // Eltern wirkt nicht), React-Events und Context laufen aber weiter über den
  // React-Baum – z. B. erreicht ein Klick im Dialog Handler am AppHeader.
  // return createPortal(dialog, document.body);

  // Next.js: beim Server-Rendern noch nichts ausgeben (kein `document`)
  return isClient ? createPortal(dialog, document.body) : null;
}
