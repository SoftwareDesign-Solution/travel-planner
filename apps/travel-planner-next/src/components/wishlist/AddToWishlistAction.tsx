/**
 * AddToWishlistAction – Aktionszeile einer Katalogkarte: „Zur Wishlist“ bzw. „In deiner Wishlist“.
 *
 * @remarks
 * Wird über `renderActions` der `DestinationList` bzw. `actions` der
 * `DestinationCard` eingesetzt. Bereits gemerkte Reiseziele zeigen einen
 * gesperrten Hinweis; während des Speicherns ist der Button gesperrt. Mit
 * `disabled` bleibt er gesperrt, solange noch unklar ist, ob das Ziel schon
 * gemerkt ist (Wishlist lädt noch).
 *
 * Next.js: reine Darstellung ohne eigene Logik, unverändert aus der React-App.
 * Den Klick verbindet {@link AddToWishlistButton} mit der Server Action; weil
 * `onAdd` eine Funktion ist, wird die Komponente nur aus Client-Komponenten verwendet.
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

/* Props */
export interface AddToWishlistActionProps {
  /** Reiseziel ist schon in der Wishlist. */
  added: boolean;
  /** Speichern läuft gerade. */
  pending?: boolean;
  /** Vorübergehend gesperrt, z. B. solange die Wishlist noch lädt. */
  disabled?: boolean;
  /** Name des Reiseziels für den Screenreader, z. B. „Kyoto“. */
  title: string;
  /** Wird beim Klick auf „Zur Wishlist“ aufgerufen. */
  onAdd: () => void;
}

/* Component */
export function AddToWishlistAction({
  added,
  pending = false,
  disabled = false,
  title,
  onAdd,
}: AddToWishlistActionProps) {
  /* Render */
  if (added) {
    return (
      <button
        type="button"
        disabled
        className="w-full rounded-lg border border-teal-line bg-teal-soft py-3 text-[13px] font-semibold text-teal-ink"
      >
        <span aria-hidden="true">✓ </span>In deiner Wishlist
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      // disabled={pending}
      disabled={pending || disabled}
      aria-label={`${title} zur Wishlist hinzufügen`}
      className="btn-primary w-full cursor-pointer py-3 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? 'Wird gemerkt …' : '+ Zur Wishlist'}
    </button>
  );
}
