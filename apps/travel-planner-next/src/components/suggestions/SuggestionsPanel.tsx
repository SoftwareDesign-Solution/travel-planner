/**
 * SuggestionsPanel – Seitenpanel „KI-Vorschläge“ mit allen Ansichten.
 *
 * @remarks
 * Zeigt je nach `state.status` die passende Ansicht (Mockup `docs/mockup/ki-*.png`):
 * Start, Laden, Ergebnisse, Fehler oder Tageslimit. Die Buttons der Ansichten
 * stehen im Fuß des Panels und bleiben beim Scrollen sichtbar, ebenso die
 * Entwickleransicht {@link SuggestDevView}, die es in jeder Ansicht gibt.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use client';

/* Imports */
import { useEffect, useId, useRef } from 'react';

import type { Suggestions } from '@/hooks/useSuggestions';
import type { NewSuggestion } from '@/schemas/suggestion.schema';

import { isExistingHit } from '@/utils/suggestion-item';

import { Modal } from '../ui/Modal';
import { SuggestDevView } from './SuggestDevView';
import { SuggestionActions } from './SuggestionActions';
import { SuggestionsError } from './SuggestionsError';
import { SuggestionsLimit } from './SuggestionsLimit';
import { SuggestionsLoading } from './SuggestionsLoading';
import { SuggestionsResults } from './SuggestionsResults';
import { SuggestionsStartForm } from './SuggestionsStartForm';

/* Props */
export interface SuggestionsPanelProps {
  /** Panel geöffnet. */
  open: boolean;
  /** Schließt das Panel; der Zustand bleibt erhalten. */
  onClose: () => void;
  /** Zustand und Aktionen aus `useSuggestions`. */
  suggestions: Suggestions;
  /** Öffnet das Formular, um ein neues Ziel zu prüfen. */
  onReview: (suggestion: NewSuggestion) => void;
}

/* Component */
export function SuggestionsPanel({ open, onClose, suggestions, onReview }: SuggestionsPanelProps) {
  /* Hooks */
  const formId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const { state, info, selection, wish, snapshot } = suggestions;

  /* Effects */
  // Beim Wechsel der Ansicht verschwindet der geklickte Button und mit ihm der Fokus.
  // In den Inhalt setzen, damit Tastatur und Screenreader im Panel bleiben
  useEffect(() => {
    if (open && document.activeElement === document.body) contentRef.current?.focus();
  }, [open, state.status]);

  /* Functions / Event Handlers */

  /** Ansicht im scrollbaren Bereich. */
  function renderContent() {
    switch (state.status) {
      case 'start':
        return (
          <SuggestionsStartForm
            id={formId}
            selection={selection}
            wish={wish}
            onModeChange={suggestions.selectMode}
            onWishChange={suggestions.setWish}
            onSubmit={suggestions.submit}
          />
        );
      case 'loading':
        return <SuggestionsLoading partial={state.partial} />;
      case 'results':
        return (
          <SuggestionsResults
            data={state.data}
            snapshot={snapshot}
            onAdjust={suggestions.reset}
            isHidden={suggestions.isHidden}
            renderActions={(item) => (
              <SuggestionActions
                item={item}
                added={suggestions.isAdded(item)}
                onAdded={() => suggestions.markAsAdded(item)}
                onReview={() => !isExistingHit(item) && onReview(item)}
                onHide={() => suggestions.hide(item)}
              />
            )}
          />
        );
      case 'error':
        return <SuggestionsError message={state.message} onRetry={suggestions.retry} />;
      case 'limit':
        return <SuggestionsLimit dailyLimit={info?.dailyLimit} onNavigate={onClose} />;
    }
  }

  /**
   * Buttons im Fuß, die zur Ansicht gehören.
   *
   * Die `key`s sind nötig: Ohne sie verwendet React beim Wechsel von „Laden“ zu „Start“
   * denselben `<button>` weiter und macht ihn noch während des Klicks auf „Abbrechen“ zum
   * Absende-Button – der Browser schickt das Formular dann sofort wieder ab.
   */
  function renderActions() {
    switch (state.status) {
      case 'start':
        return (
          <div key="start" className="px-6 py-5">
            <button
              type="submit"
              form={formId}
              disabled={!selection}
              className="btn-primary w-full cursor-pointer py-3.5 text-[15px] disabled:cursor-wait disabled:opacity-60"
            >
              <span aria-hidden="true">✦ </span>Vorschläge holen
            </button>
          </div>
        );
      case 'loading':
        return (
          <div key="loading" className="px-6 py-5">
            <button
              type="button"
              onClick={suggestions.reset}
              className="btn-ghost w-full cursor-pointer py-3"
            >
              Abbrechen
            </button>
          </div>
        );
      case 'results':
        return (
          <div
            key="results"
            className="flex items-center justify-between gap-4 border-t border-line bg-shell px-6 py-4"
          >
            <p className="font-mono text-[11.5px] leading-relaxed text-ink-mute">
              KI kann sich irren · neue Ziele bitte prüfen
              {info && ` · ${info.dailyLimit - info.remainingToday} von ${info.dailyLimit} heute`}
            </p>
            <button
              type="button"
              onClick={suggestions.refresh}
              disabled={!selection}
              className="btn-ghost shrink-0 cursor-pointer"
            >
              <span aria-hidden="true">↻ </span>Neue Vorschläge
            </button>
          </div>
        );
      default:
        return null;
    }
  }

  /* Render */
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="KI-Vorschläge"
      subtitle="Passend zu deiner Wishlist"
      placement="side"
      footer={
        // In den Ergebnissen steht der Hinweis ganz unten, sonst gehört der Button zum Inhalt.
        // Die Entwickleransicht bleibt an derselben Stelle im Baum und behält so ihren Tab
        <>
          {state.status !== 'results' && renderActions()}
          <SuggestDevView suggestions={suggestions} />
          {state.status === 'results' && renderActions()}
        </>
      }
    >
      <div ref={contentRef} tabIndex={-1} className="outline-none">
        {renderContent()}
      </div>
    </Modal>
  );
}
