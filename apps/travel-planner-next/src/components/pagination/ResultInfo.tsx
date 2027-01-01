/**
 * ResultInfo – Ergebniszeile über dem Raster: „Ziele 5–8 von 12“ und „Pro Seite“.
 *
 * @remarks
 * Die Links der {@link Pagination} springen hierher (`#ergebnisse`). `tabIndex={-1}`
 * macht den Text dafür fokussierbar: {@link FocusOnPageChange} setzt den Fokus nach
 * dem Blättern hierher, mit der Tastatur geht es an den Ergebnissen weiter. `aria-live` sagt Änderungen an, auch beim Filtern.
 *
 * @workshop next
 * @exercise next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern
 */

/* Imports */
import type { SearchParamsRecord } from '@/utils/destination-filter-params';

import { resultRange } from '@/utils/page-range';

import { FocusOnPageChange } from './FocusOnPageChange';
import { PageSizeSelect } from './PageSizeSelect';

/* Constants */

/** Anker der Ergebnisliste. */
export const RESULTS_ID = 'ergebnisse';

/* Props */
export interface ResultInfoProps {
  /** Aktuelle Seite, ab 1. */
  page: number;
  /** Treffer pro Seite. */
  pageSize: number;
  /** Anzahl aller Treffer. */
  total: number;
  /** Aktuelle Suchparameter, für „Pro Seite“. */
  params: SearchParamsRecord;
}

/* Component */
export function ResultInfo({ page, pageSize, total, params }: ResultInfoProps) {
  /* Render */
  return (
    <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-3">
      <p
        id={RESULTS_ID}
        tabIndex={-1}
        aria-live="polite"
        className="scroll-mt-6 font-mono text-[13px] text-ink-soft outline-none"
      >
        Ziele <strong className="font-semibold text-ink">{resultRange(page, pageSize, total)}</strong> von{' '}
        <strong className="font-semibold text-ink">{total}</strong>
      </p>
      <FocusOnPageChange targetId={RESULTS_ID} page={page} />
      <PageSizeSelect pageSize={pageSize} params={params} />
    </div>
  );
}
