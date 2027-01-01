---
name: workshop-bereitstellen
description: Erzeugt das Workshop-Repository für einen Kurs (z. B. react-basics) aus dem Travel-Planner-Workspace und veröffentlicht es für einen Termin, z. B. "Stell react-basics für den 20.01.2027 bereit".
---

# Workshop bereitstellen

Erzeugt aus einer App des Nx-Workspace ein eigenständiges Workshop-Projekt mit Starter-Stand und Lösungs-Branches und veröffentlicht es im festen Workshop-Repository.

## Eingaben

- **Kurs:** `react-basics`, `react-advanced`, `vue-basics`, `vue-advanced`, `next`, `nuxt` oder `storybook-react`
- **Termin:** Datum im Format `JJJJ-MM-TT`

Fehlt eine Angabe, nachfragen.

## Zuordnung Kurs → App → Repository

| Kurs | App | Repository |
| --- | --- | --- |
| `react-basics` | `apps/travel-planner-react` | `SoftwareDesign-Solution/travel-planner-react-basics` |
| `react-advanced` | `apps/travel-planner-react` | `SoftwareDesign-Solution/travel-planner-react-advanced` |
| `storybook-react` | `apps/travel-planner-react` (Basis `react-advanced`) | `SoftwareDesign-Solution/travel-planner-storybook` |
| `vue-basics` | `apps/travel-planner-vue` | `SoftwareDesign-Solution/travel-planner-vue-basics` |
| `vue-advanced` | `apps/travel-planner-vue` | `SoftwareDesign-Solution/travel-planner-vue-advanced` |
| `next` | `apps/travel-planner-next` | `SoftwareDesign-Solution/travel-planner-next` |
| `nuxt` | `apps/travel-planner-nuxt` | `SoftwareDesign-Solution/travel-planner-nuxt` |

Repo-Name, `package.json`-Name und Ordnername nach dem Klonen sind identisch.

Export und Veröffentlichung laufen über das Nx-Plugin `tools/workshop-plugin`. Jede App hat je Kurs die Targets `export-<kurs>` und `publish-<kurs>`, z. B. `@travel-planner/travel-planner-react:export-react-basics`. Regeln je Kurs (mitgelieferte Dateien, spätere Umzüge, eigene Dateien und Pakete) stehen in `tools/workshops/<kurs>.json`.

## Ablauf

1. **Vorprüfung**
   - Arbeitsverzeichnis sauber (`git status`), sonst abbrechen und nachfragen.
   - Lint, Typecheck und Tests der App laufen fehlerfrei.
   - Hinweis geben, falls `dependencies-aktualisieren` länger nicht gelaufen ist.

2. **README der App** (`apps/<app>/README.md`) prüfen: Kursname, Setup-Schritte, Liste der Aufgaben und der Hinweis **„Bitte das Repository zum Workshop frisch klonen.“** Der Export übernimmt sie in jeden Stand, eine Änderung im Workshop-Repository würde beim nächsten Veröffentlichen überschrieben. Änderungen vorher zeigen, Manuel committet sie selbst.

3. **Export** aller Stände in einen Ordner außerhalb des Repos:

   ```bash
   pnpm exec nx run @travel-planner/<app>:export-<kurs> --check
   pnpm exec nx run @travel-planner/<app>:export-<kurs> --stages all --out <ordner>
   ```

   `<app>` ist der Ordnername unter `apps/`. Die Stände liegen danach unter `<ordner>/<kurs>/`. Der Export

   - löst die Workshop-Marker für den Kurs auf (fremde Blöcke löschen, eigene einkommentieren),
   - erzeugt `main`, je Aufgabe `solution-<N>-<name>` und `final`,
   - kopiert die mitgelieferten Dateien in die Lab-Ordner (`labs/exercise-<N>-<name>/files/`),
   - behält Dateien und Pakete, die nur einem Kurs gehören, nur in dessen Export (z. B. Storybook bei `storybook-react`).

   Meldet `--check` Fehler, abbrechen und die Meldungen nennen.

4. **Prüfung jedes Stands** (`main` und alle `solution-*`)
   - `pnpm install` einmal in `<ordner>/<kurs>/`, nicht in den einzelnen Ständen: Alle teilen sich dieses `node_modules`.
   - Build, Typecheck und Tests in jedem Stand.
   - Kein verbleibender Marker (`@workshop`, `@exercise`, `@solution`) im Export.
   - Keine `.env` und keine Zugangsdaten im Export. Eine `.env`, die zum Testen in einem Stand angelegt wurde, zählt nicht: `publish-<kurs>` exportiert neu.
   - Bei Fehlern abbrechen und die fehlerhaften Dateien und Marker nennen.
   - Ausnahme: Enthält ein Starter absichtlich einen Fehler, dürfen die davon betroffenen Tests bis zum Lösungsstand der Aufgabe rot sein (z. B. `storybook-react/06`: Accessibility-Check in den Stories von `PasswordField`, `LoginPage` und `RegisterPage`). Diese Tests im Abschluss nennen.

5. **Veröffentlichen**
   - Probelauf, überträgt nichts und zeigt, was sich im Workshop-Repository ändern würde:

     ```bash
     pnpm exec nx run @travel-planner/<app>:publish-<kurs> --tag <JJJJ-MM-TT>
     ```

   - Meldet der Probelauf Probleme (nicht committete Änderungen, übrige Marker, Bezüge zum Nx-Workspace, fehlendes Repository), diese nennen und abbrechen. Ein fehlendes Repository legt Manuel an oder gibt es ausdrücklich frei (`gh repo create … --public`).
   - Ausgabe zeigen und von Manuel bestätigen lassen, weil der Force-Push den bisherigen Stand überschreibt.
   - Erst danach denselben Befehl mit `--push`. Er überträgt `main` und alle `solution-*`-Branches, löscht veraltete `solution-*`-Branches und setzt den Termin-Tag, z. B. `2027-01-20`.

6. **Nur Nuxt/Next.js:** daran erinnern, eine eigene Datenbank-Instanz für den Termin bereitzustellen bzw. zurückzusetzen und zu seeden.

## Abschluss

Kurz melden: Repository-URL, Anzahl der Aufgaben bzw. Lösungs-Branches, gesetzter Termin-Tag, Auffälligkeiten aus der Prüfung.
