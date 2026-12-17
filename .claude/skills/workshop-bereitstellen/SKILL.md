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

## Ablauf

1. **Vorprüfung**
   - Arbeitsverzeichnis sauber (`git status`), sonst abbrechen und nachfragen.
   - Lint, Typecheck und Tests der App laufen fehlerfrei.
   - Hinweis geben, falls `dependencies-aktualisieren` länger nicht gelaufen ist.

2. **Export** mit `node tools/export-workshop.mjs --course <kurs> --out <tmp-ordner>`
   - Workshop-Marker für den Kurs auflösen (fremde Blöcke löschen, eigene einkommentieren).
   - Für `main` und jede Aufgabe einen Stand `solution-<N>-<name>` erzeugen und die Aufgaben-Marker auflösen.
   - Storybook-Dateien nur bei `storybook-react` behalten.
   - Nx-Bezüge entfernen, eigenständige `package.json`, `.gitignore`, `.env.example`, Mock-API bzw. DB-Setup beilegen, `labs/<kurs>/` nach `labs/` kopieren (nur den eigenen Kurs).
   - Existiert `tools/export-workshop.mjs` noch nicht: abbrechen und darauf hinweisen (Phase 15 der Roadmap).

3. **Prüfung jedes Stands** (`main` und alle `solution-*`)
   - `pnpm install`, Build, Typecheck und Tests im exportierten Projekt.
   - Kein verbleibender Marker (`@workshop`, `@exercise`, `@solution`) im Export.
   - Keine `.env` und keine Zugangsdaten im Export.
   - Bei Fehlern abbrechen und die fehlerhaften Dateien und Marker nennen.
   - Ausnahme: Enthält ein Starter absichtlich einen Fehler, dürfen die davon betroffenen Tests bis zum Lösungsstand der Aufgabe rot sein (z. B. `storybook-react/06`: Accessibility-Check in den Stories von `PasswordField`, `LoginPage` und `RegisterPage`). Diese Tests im Abschluss nennen.

4. **README des Workshop-Repos** aktualisieren: Kursname, Termin, Setup-Schritte, Liste der Aufgaben und der Hinweis **„Bitte das Repository zum Workshop frisch klonen.“**

5. **Veröffentlichen** – vorher bei Manuel bestätigen lassen, weil der Force-Push den bisherigen Stand überschreibt:
   - Repository anlegen, falls es fehlt (`gh repo create … --public`).
   - `main` und alle `solution-*`-Branches per Force-Push übertragen, veraltete `solution-*`-Branches löschen.
   - Termin-Tag setzen, z. B. `2027-01-20`.

6. **Nur Nuxt/Next.js:** daran erinnern, eine eigene Datenbank-Instanz für den Termin bereitzustellen bzw. zurückzusetzen und zu seeden.

## Abschluss

Kurz melden: Repository-URL, Anzahl der Aufgaben bzw. Lösungs-Branches, gesetzter Termin-Tag, Auffälligkeiten aus der Prüfung.
