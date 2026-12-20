/**
 * SectionErrorBoundary – fängt Fehler eines Seitenabschnitts ab, statt die ganze Seite zu ersetzen.
 *
 * @remarks
 * `error.tsx` gilt immer für den ganzen Routenabschnitt: Schlägt z. B. nur das
 * Laden der „Ähnlichen Ziele“ fehl, wäre sonst die ganze Detailseite weg. Diese
 * Boundary um einen `<Suspense>`-Bereich zeigt den Fehler nur an dieser Stelle.
 *
 * Error Boundaries gibt es in React nur als Klassenkomponente
 * (`getDerivedStateFromError`); deshalb hier eine kleine Klasse statt eines
 * Pakets wie `react-error-boundary`. `override` an `state` und `render`, weil
 * `noImplicitOverride` im Workspace aktiv ist. Nicht `next/dist/…/error-boundary`
 * verwenden – das ist interner Code von Next.js und kann sich jederzeit ändern.
 *
 * „Erneut versuchen“ wie in `error.tsx`: `router.refresh()` holt die Daten auf
 * dem Server neu, das Zurücksetzen der Boundary rendert den Abschnitt neu.
 *
 * `notFound()` und `redirect()` arbeiten intern ebenfalls mit geworfenen
 * Fehlern. Die darf die Boundary nicht schlucken, sonst erschiene statt der
 * 404-Seite „konnte nicht geladen werden“. `unstable_rethrow` wirft solche
 * Next.js-Fehler weiter an die Boundaries von Next.js.
 */

'use client';

/* Imports */
import { unstable_rethrow, useRouter } from 'next/navigation';
import { Component, type ReactNode, startTransition } from 'react';

import { ErrorState } from './ErrorState';

/* Props */
export interface SectionErrorBoundaryProps {
  /** Überschrift der Fehlermeldung, z. B. „Ähnliche Ziele konnten nicht geladen werden“. */
  title: string;
  /** Der geschützte Abschnitt, meist ein `<Suspense>` mit einer asynchronen Server Component. */
  children: ReactNode;
}

interface SectionErrorBoundaryState {
  /** Gefangener Fehler; `null` = Abschnitt normal anzeigen. */
  error: unknown;
}

/* Components */

/** Fehleranzeige mit „Erneut versuchen“ (Funktionskomponente, damit `useRouter` nutzbar ist). */
function SectionErrorFallback({ title, onReset }: { title: string; onReset: () => void }) {
  const router = useRouter();

  function handleRetry() {
    startTransition(() => {
      router.refresh();
      onReset();
    });
  }

  return <ErrorState title={title} onRetry={handleRetry} />;
}

/** Error Boundary für einen Seitenabschnitt. */
export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  override state: SectionErrorBoundaryState = { error: null };

  /** Wird von React bei einem Fehler im Abschnitt aufgerufen und schaltet auf die Fehleranzeige. */
  static getDerivedStateFromError(error: unknown): SectionErrorBoundaryState {
    return { error };
  }

  /** Zurück zum Abschnitt, nachdem die Daten neu geholt wurden. */
  private handleReset = () => {
    this.setState({ error: null });
  };

  override render() {
    if (this.state.error !== null) {
      // notFound(), redirect() usw. an Next.js weiterreichen statt als Fehler anzeigen
      unstable_rethrow(this.state.error);
      return <SectionErrorFallback title={this.props.title} onReset={this.handleReset} />;
    }
    return this.props.children;
  }
}
