/**
 * Fertige Einträge aus einer Antwort, die noch geschrieben wird.
 *
 * @remarks
 * Das AI SDK liefert beim Streaming immer das ganze bisherige Objekt. Der letzte
 * Eintrag der zuletzt begonnenen Liste ist dabei meist unvollständig, z. B. mit halber
 * Begründung. Er gilt erst als fertig, wenn danach etwas Neues beginnt.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Interfaces / Types */

/** Bisheriger Stand der Antwort. */
export type PartialOutput = Partial<Record<'existing' | 'suggestions', unknown[]>>;

/** Fertiger Eintrag mit der Liste, aus der er stammt. */
export interface CompleteItem {
  list: keyof PartialOutput;
  value: unknown;
}

/* Functions */

/**
 * Erstellt einen Leser, der jeden Eintrag genau einmal ausgibt.
 *
 * @returns Funktion für den aktuellen Stand; `isFinished` gibt auch den letzten Eintrag frei
 */
export function createItemReader() {
  const readCounts = { existing: 0, suggestions: 0 };

  return (output: PartialOutput, isFinished = false): CompleteItem[] => {
    const keys = Object.keys(output);
    return (['existing', 'suggestions'] as const).flatMap((list) => {
      const items = output[list] ?? [];
      const isOpen = !isFinished && keys.at(-1) === list;
      const completeCount = isOpen ? items.length - 1 : items.length;
      const newItems = items.slice(readCounts[list], Math.max(completeCount, 0));
      readCounts[list] += newItems.length;
      return newItems.map((value) => ({ list, value }));
    });
  };
}
