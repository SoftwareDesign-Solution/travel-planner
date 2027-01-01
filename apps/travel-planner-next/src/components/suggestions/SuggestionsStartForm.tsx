/**
 * SuggestionsStartForm – Startansicht: Datenquelle wählen und Wunsch formulieren.
 *
 * @remarks
 * Der Absende-Button steht im Fuß des Panels und ist über die `id` mit dem Formular
 * verbunden (Attribut `form`). React Hook Form braucht es hier nicht: Beide Felder
 * sind optional, geprüft wird nur die Länge – das kann `maxLength`.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { FormEvent } from 'react';

import type { SuggestSelection } from '@/hooks/suggestions-reducer';
import type { SuggestMode } from '@/schemas/suggestion.schema';

import { WISH_MAX_LENGTH } from '@/schemas/suggestion.schema';

import { TextAreaField } from '../ui/TextAreaField';
import { SuggestModeField } from './SuggestModeField';

/* Props */
export interface SuggestionsStartFormProps {
  /** ID des Formulars für den Button im Fuß. */
  id: string;
  /** Aktuelle Auswahl; `null`, solange die Angaben des Servers laden. */
  selection: Required<SuggestSelection> | null;
  /** Freitext-Wunsch. */
  wish: string;
  onModeChange: (mode: SuggestMode) => void;
  onWishChange: (wish: string) => void;
  onSubmit: () => void;
}

/* Component */
export function SuggestionsStartForm({
  id,
  selection,
  wish,
  onModeChange,
  onWishChange,
  onSubmit,
}: SuggestionsStartFormProps) {
  /* Functions / Event Handlers */
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  /* Render */
  return (
    <form id={id} onSubmit={handleSubmit} className="flex flex-col gap-6">
      <SuggestModeField selection={selection} onChange={onModeChange} />
      <TextAreaField
        label="Was wünschst du dir? (optional)"
        placeholder="z. B. Städtereise in Südeuropa, gern am Wasser."
        value={wish}
        onChange={(event) => onWishChange(event.target.value)}
        maxLength={WISH_MAX_LENGTH}
      />
    </form>
  );
}
