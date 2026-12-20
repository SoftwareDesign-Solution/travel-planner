/**
 * Checkbox – Kontrollkästchen mit Beschriftung, z. B. „Angemeldet bleiben“.
 *
 * @remarks
 * Alle übrigen Props gehen an das `<input>`, daher direkt mit
 * `{...register('remember')}` aus react-hook-form nutzbar.
 */

/* Imports */
import type { ComponentProps, ReactNode } from 'react';

/* Props */
export type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  /** Beschriftung neben dem Kästchen, darf Links enthalten. */
  children: ReactNode;
};

/* Component */
export function Checkbox({ children, className = '', ...input }: CheckboxProps) {
  /* Render */
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft">
      <input
        type="checkbox"
        className={`focus-ring mt-0.5 size-4 shrink-0 accent-teal ${className}`}
        {...input}
      />
      <span>{children}</span>
    </label>
  );
}
