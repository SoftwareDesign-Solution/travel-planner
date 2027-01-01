/**
 * SuggestDevDebug – Tab „Prompt“ bzw. „Berechnung“ der Entwickleransicht.
 *
 * @remarks
 * Zeigt, wie die Antwort zustande kam:
 * - `llm`: System-Prompt und Nutzer-Nachricht im Klartext, vom Katalog nur den Umfang,
 * - `rules`: Formel, Schwellen und Punkte je Ziel,
 * - `mock`: nichts zu zeigen, die Antwort steht fest.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestDebug } from '@/schemas/suggestion.schema';

import { estimateTokens } from '@/utils/estimate-tokens';

import { CopyButton } from '../ui/CopyButton';

/* Interfaces / Types */
type PromptDebug = Extract<SuggestDebug, { kind: 'prompt' }>;
type RulesDebug = Extract<SuggestDebug, { kind: 'rules' }>;

/* Constants */
const integerFormat = new Intl.NumberFormat('de-DE');
/** Punkte mit mindestens einer Nachkommastelle, damit die Spalten vergleichbar sind. */
const pointsFormat = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

/* Components */

/** Abschnitt des Prompts mit Rolle und geschätztem Umfang. */
function PromptPart({
  role,
  text,
  info,
}: {
  role: 'SYSTEM' | 'NUTZER';
  text: string;
  info: string;
}) {
  return (
    <section>
      <h4 className="flex items-center gap-2">
        <span
          className={`rounded px-1.5 py-0.5 text-white ${role === 'SYSTEM' ? 'bg-coral' : 'bg-teal'}`}
        >
          {role}
        </span>
        <span className="text-paper/60">{info}</span>
      </h4>
      <p className="mt-2 whitespace-pre-wrap leading-relaxed">{text}</p>
    </section>
  );
}

/** Prompt des Sprachmodells. */
function PromptView({ debug }: { debug: PromptDebug }) {
  const metrics = {
    model: debug.model,
    maxTokens: integerFormat.format(debug.maxTokens),
    schema: debug.schema,
    input: `≈ ${integerFormat.format(debug.inputTokensEstimate)} Tokens`,
  };
  const formatTokens = (text: string) => `≈ ${integerFormat.format(estimateTokens(text))} Tokens`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <CopyButton label="Prompt kopieren" text={`${debug.system}\n\n${debug.user}`} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        {Object.entries(metrics).map(([name, value]) => (
          <div key={name} className="min-w-0">
            <dt className="text-paper/60">{name}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <PromptPart role="SYSTEM" text={debug.system} info={formatTokens(debug.system)} />
      <PromptPart role="NUTZER" text={debug.user} info={`${formatTokens(debug.user)} + Katalog`} />
      <p className="flex justify-between gap-4 rounded-lg border border-paper/25 px-3 py-2">
        <span>Katalog-Auszug · {debug.catalogCount} Ziele</span>
        <span className="text-paper/60">
          ≈ {integerFormat.format(debug.catalogExcerptTokens)} Tokens
        </span>
      </p>
      <p className="text-paper/60">API-Schlüssel und Header werden nie angezeigt.</p>
    </div>
  );
}

/** Rechenweg des Providers `rules`. */
function RulesView({ debug }: { debug: RulesDebug }) {
  const { formula, thresholds, rows, excluded } = debug;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="text-paper/60">Formel</h4>
        <p className="mt-1 leading-relaxed">{formula}</p>
        <p className="mt-1">
          <span className="text-paper/60">Einstufung</span> ≥{' '}
          {integerFormat.format(thresholds.veryGood)} passt sehr gut · ≥{' '}
          {integerFormat.format(thresholds.good)} passt gut · sonst mit Abstrichen
        </p>
      </div>

      {/* `tabIndex`: schmaler als die Tabelle, per Tastatur seitlich scrollbar */}
      <div tabIndex={0} role="region" aria-label="Punkte je Ziel" className="overflow-x-auto">
        <table className="w-full text-left text-[11px]">
          <thead className="text-paper/60">
            <tr>
              <th scope="col" className="py-1.5 pr-3 font-normal">
                Ziel
              </th>
              <th scope="col" className="px-1.5 text-right font-normal">
                Reisezeit
              </th>
              <th scope="col" className="px-1.5 text-right font-normal">
                Tags
              </th>
              <th scope="col" className="px-1.5 text-right font-normal">
                ähnlich
              </th>
              <th scope="col" className="px-1.5 text-right font-normal">
                Summe
              </th>
              <th scope="col" className="pl-1.5 font-normal">
                Ergebnis
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.destinationId}
                className={`border-t border-paper/15 ${row.picked ? 'bg-teal/35' : 'text-paper/75'}`}
              >
                <th scope="row" className="py-1.5 pr-3 pl-1 font-normal">
                  {row.title}
                </th>
                <td className="px-1.5 text-right">{pointsFormat.format(row.season)}</td>
                <td className="px-1.5 text-right">{pointsFormat.format(row.tags)}</td>
                <td className="px-1.5 text-right">{row.similarTo ? `+1 ${row.similarTo}` : '–'}</td>
                <td className="px-1.5 text-right font-semibold">
                  {pointsFormat.format(row.total)}
                </td>
                <td className="pr-1 pl-1.5 whitespace-nowrap">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="leading-relaxed text-paper/75">
        <p>Ausgeschlossen: {excluded.join(', ') || 'keine'}</p>
        <p>Gleichstand → höhere Reisezeit, dann kleinere id</p>
        <p>Dauer länger als der Zeitraum → Warnung</p>
      </div>
    </div>
  );
}

/* Props */
export interface SuggestDevDebugProps {
  /** Rechenweg oder Prompt; fehlt vor der ersten Anfrage und bei frühen Fehlern. */
  debug?: SuggestDebug;
}

/* Component */
export function SuggestDevDebug({ debug }: SuggestDevDebugProps) {
  /* Render */
  switch (debug?.kind) {
    case 'prompt':
      return <PromptView debug={debug} />;
    case 'rules':
      return <RulesView debug={debug} />;
    case 'mock':
      return <p>Feste Testantwort – kein Prompt, keine Berechnung.</p>;
    default:
      return <p className="text-paper/75">Noch keine Daten.</p>;
  }
}
