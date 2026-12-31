/**
 * JsonView – formatiertes JSON mit Syntaxfarben, für dunklen Hintergrund.
 *
 * @remarks
 * Ein regulärer Ausdruck zerlegt den Text in Schlüssel, Texte, Zahlen und
 * `null`/`true`/`false`. Alles wird als normaler React-Text ausgegeben, kein
 * `dangerouslySetInnerHTML`: Inhalte aus der KI können so kein HTML einschleusen.
 */

/* Constants */

/** Findet Texte (mit Doppelpunkt dahinter: Schlüssel), Schlüsselwörter und Zahlen. */
const TOKEN_PATTERN = /("(?:\\.|[^"\\])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?)/g;

/* Functions */

/** Farbe je Art des Teilstücks. */
function getTokenClass(token: string): string {
  if (token.startsWith('"')) return token.endsWith(':') ? 'text-teal-line' : 'text-coral-soft';
  return /^(true|false|null)$/.test(token) ? 'text-paper/55' : 'text-white';
}

/* Props */
export interface JsonViewProps {
  /** Bereits formatiertes JSON, z. B. aus `JSON.stringify(data, null, 2)`. */
  json: string;
}

/* Component */
export function JsonView({ json }: JsonViewProps) {
  /* Render */
  return (
    <pre className="overflow-x-auto leading-relaxed text-paper/80">
      {/* `split` mit Klammern liefert abwechselnd Zwischentext und Treffer */}
      {json.split(TOKEN_PATTERN).map((part, index) =>
        index % 2 === 0 ? (
          part
        ) : (
          <span key={index} className={getTokenClass(part)}>
            {part}
          </span>
        ),
      )}
    </pre>
  );
}
