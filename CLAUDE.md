# Travel Planner – Hinweise für Claude Code

Referenz-Workspace für Manuels Schulungsprojekt „Travel Planner“. Aus den Apps in diesem Nx-Workspace werden eigenständige Workshop-Repositories exportiert. Teilnehmer sehen dieses Repository nie als Nx-Workspace.

Ausführliche Planung: `docs/ROADMAP.md` · Code-Vorlagen: `docs/TEMPLATE.md`

## Grundsätze

- Vier **vollständig eigenständige** Apps unter `apps/`: `travel-planner-react`, `travel-planner-next`, `travel-planner-vue`, `travel-planner-nuxt`.
- **Kein geteilter Code** zwischen den Apps: keine `libs/`, keine Imports aus einer anderen App. Typen, Schemas, Demodaten und Backend-Anbindung existieren bewusst je App.
- **Vertikale Arbeitsweise:** Eine App wird komplett fertiggestellt, bevor die nächste beginnt. Reihenfolge: **React → Next.js → Vue → Nuxt**.
- Paketmanager: **pnpm**. Befehle über `pnpm exec nx …`.
- Sprache: Kommentare, Doku und Aufgaben auf **Deutsch**, Bezeichner im Code auf **Englisch**.

## Aktueller Stand

- Aktuelles Framework: **React** (`apps/travel-planner-react`)
- Diese Zeile bei jedem Wechsel des Durchlaufs aktualisieren.

## Commits

- Conventional Commits: `type(scope): message` (Englisch), Typen und Scopes siehe `docs/ROADMAP.md`.
- Commit-Reihenfolge = Reihenfolge der Roadmap. Ein Roadmap-Punkt = ein kleiner, lauffähiger Commit.
- Keine Aufgaben-Tags in Git. Workshop-Stände entstehen ausschließlich aus dem aktuellen Code und den Markern.
- Nicht committen oder pushen, ohne dass Manuel darum bittet.

## Code-Struktur und Kommentare

- Struktur, Abschnitts-Kommentare und TSDoc-Header nach `docs/TEMPLATE.md` (Vue-SFC, React-Komponente, Module ohne UI).
- Jede Datei beginnt mit einem TSDoc-Header; Props, exportierte Funktionen und Typen bekommen eine TSDoc-Zeile.
- Ordner: `hooks/` in React, `composables/` in Vue. Services heißen `<domain>.service.ts` und exportieren einzelne benannte Funktionen.

## Workshop-Marker (Basic/Advanced, React und Vue)

Basic- und Advanced-Variante stehen **in derselben Datei**. Keine Varianten-Dateien mit `.basic`/`.advanced`-Suffix.

```ts
/** @workshop-begin react-advanced Destinations über Redux laden */
const { items, status } = useAppSelector(selectDestinations)
/** @workshop-end */

/** @workshop-begin react-basics Destinations mit useEffect laden */
// const [items, setItems] = useState<Destination[]>([])
// useEffect(() => { getDestinations().then(setItems) }, [])
/** @workshop-end */
```

- Kurse: `react-basics`, `react-advanced`, `vue-basics`, `vue-advanced`, `storybook-react`. Next.js und Nuxt sind Einzelkurse ohne Kurs-Marker.
- **Aktiv ist immer Advanced.** Inaktiver Code wird **zeilenweise mit `// `** auskommentiert, nie als Block-Kommentar.
- Gehört eine ganze Datei zu einem Kurs: `/** @workshop react-advanced */` im Datei-Header.
- Imports, die nur eine Variante braucht, kommen in einen eigenen Block.
- Templates: `<!-- @workshop-begin … -->`, JSX: `{/* @workshop-begin … */}`.

## Aufgaben-Marker (erst wenn eine App vollständig läuft)

```tsx
/** @exercise-begin react-basics/03 DestinationCard bauen */
/** @solution-start */
export function DestinationCard({ destination }: Props) { … }
/** @solution-end */
/** @exercise-starter
export function DestinationCard({ destination }: Props) {
  // TODO: Aufgabe 3 – Karte umsetzen
  return null
}
*/
/** @exercise-end */
```

- Stand `solution-<N>` (Branch `solution-<N>-<name>`, `<N>` ohne führende Null): Aufgaben ≤ N zeigen die Lösung, Aufgaben > N den Starter (oder nichts). `main` zeigt überall den Starter.
- Jeder Marker steht als eigene Zeile. Blöcke strikt verschachteln: Kurs außen → Aufgabe → Lösung innen.
- Der Starter muss kompilieren.
- Inaktive Template-Blöcke enthalten keine Aufgaben mit Starter.

**Faustregel:** Alles erst lauffähig programmieren. Kurs-Varianten beim Ersetzen markieren, Aufgaben am Ende.

## Versions-Pins (bei Updates nicht anheben)

- `json-server@0.17.4` und `json-server-auth@2.1.0` – json-server-auth ist mit json-server v1 nicht kompatibel.
- `@esbuild/win32-arm64` (optionalDependency im Root) muss **exakt** der esbuild-Version entsprechen, die Cypress mitbringt (aktuell `0.28.1`). Hintergrund: Cypress liefert esbuild nur für x64 aus; auf Windows ARM64 zeigt `ESBUILD_BINARY_PATH` in der lokalen `.env` auf diese Binärdatei. Bei jedem Cypress-Update die mitgelieferte Version prüfen und nachziehen, nicht unabhängig auf `latest` anheben.

## Sicherheit

- Das Repository ist **öffentlich**. Niemals `.env`, Connection-Strings (z. B. Neon `DATABASE_URL`), Tokens oder Passwörter committen. Nur `.env.example` mit Platzhaltern.

## Skills

- `workshop-bereitstellen` – Workshop-Repo für einen Termin erzeugen und veröffentlichen
- `dependencies-aktualisieren` – Abhängigkeiten vor einem Workshop aktualisieren
- `aufgabe-anlegen` – Aufgabe im Code markieren und Aufgabenblatt schreiben

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
