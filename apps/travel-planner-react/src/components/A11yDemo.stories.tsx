/**
 * Accessibility-Demo – absichtliche Verstöße für Kapitel 09 des Storybook-Workshops.
 *
 * @remarks
 * Die Komponenten hier sind Nachbauten nur für die Demo. Die echten Komponenten
 * (`DestinationCard`, `AddToWishlistAction`, `FieldShell`) haben diese Fehler nicht.
 * `a11y.test: 'todo'` hält die Befunde sichtbar, ohne den Testlauf scheitern zu lassen.
 *
 * @workshop storybook-react
 * @chapter storybook-react a11y/addon
 * @chapter storybook-react a11y/befunde
 * @chapter storybook-react a11y/beheben
 */

/* Imports */
import preview from '../../.storybook/preview';

/* Demo-Komponenten */
function DemoCard() {
  return (
    <article className="flex max-w-[320px] flex-col overflow-hidden rounded-xl border border-line bg-white">
      <img
        src="https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&q=80"
        className="aspect-video w-full object-cover"
      />
      <div className="flex flex-col gap-2 p-4.5">
        <h3 className="font-display text-xl leading-tight">Lissabon, Portugal</h3>
        <p className="font-mono text-[12.5px] text-neutral-400">
          <span>ab 749 €</span>
        </p>
        <button type="button" className="btn-primary py-3">
          <span aria-hidden="true">♥</span>
        </button>
      </div>
    </article>
  );
}

function DemoPriceField() {
  return (
    <form className="flex max-w-[320px] flex-col gap-1.5">
      <span className="label-cap">Preis ab (€)</span>
      <input type="number" className="input" />
    </form>
  );
}

const meta = preview.meta({
  title: 'Workshop/Accessibility-Demo',
  tags: ['!autodocs'],
  parameters: {
    a11y: { test: 'todo' },
    chromatic: { disableSnapshot: true },
  },
});

/** @summary Karte mit Bild ohne alt, hellgrauem Preis und Herz-Button ohne Namen. */
export const CardWithViolations = meta.story({
  render: () => <DemoCard />,
});

/** @summary Preisfeld ohne verknüpftes Label. */
export const FieldWithoutLabel = meta.story({
  render: () => <DemoPriceField />,
});
