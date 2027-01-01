/**
 * PageSizeSelect – Auswahl „Pro Seite“ (4, 8 oder 12 Einträge).
 *
 * @remarks
 * Client Component: Eine Auswahl schreibt `pageSize` in die Adresse und beginnt
 * wieder bei Seite 1; die Filter bleiben. `push` statt `replace`, damit die
 * Zurück-Taste zur vorherigen Ansicht führt.
 *
 * @workshop next
 * @exercise next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern
 */

'use client';

/* Imports */
import { useRouter } from 'next/navigation';
import { useId, useTransition } from 'react';

import type { SearchParamsRecord } from '@/utils/destination-filter-params';

import { hrefFor, PAGE_SIZES } from '@/utils/pagination-params';

/* Props */
export interface PageSizeSelectProps {
  /** Aktuelle Seitengröße. */
  pageSize: number;
  /** Aktuelle Suchparameter; alle außer `page` und `pageSize` bleiben erhalten. */
  params: SearchParamsRecord;
}

/* Component */
export function PageSizeSelect({ pageSize, params }: PageSizeSelectProps) {
  /* Hooks (Router) */
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const id = useId();

  /* Derived Values */
  // pageSize=1 steht nicht zur Auswahl, muss aber sichtbar sein, wenn es in der Adresse steht
  const options = PAGE_SIZES.some((size) => size === pageSize)
    ? PAGE_SIZES
    : [pageSize, ...PAGE_SIZES];

  /* Functions / Event Handlers */
  function handleChange(value: string) {
    startTransition(() => {
      router.push(hrefFor({ ...params, pageSize: value }, 1), { scroll: false });
    });
  }

  /* Render */
  return (
    // data-pending blendet das Raster ab, siehe LinkPending
    <div className="flex shrink-0 items-center gap-2" data-pending={isPending ? '' : undefined}>
      <label htmlFor={id} className="font-mono text-[13px] text-ink-soft">
        Pro Seite
      </label>
      <select
        id={id}
        value={pageSize}
        onChange={(event) => handleChange(event.target.value)}
        className="field w-20 cursor-pointer py-1.5"
      >
        {options.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </div>
  );
}
