---
name: aufgabe-anlegen
description: Legt eine Workshop-Aufgabe im fertigen Travel-Planner-Code an – Aufgaben-Marker mit Starter setzen und das Aufgabenblatt in Markdown schreiben, z. B. "Leg Aufgabe react-basics/03 an: DestinationCard bauen". Auch zum Umnummerieren oder Entfernen von Aufgaben.
---

# Aufgabe anlegen

Aufgaben werden erst angelegt, wenn die betroffene App vollständig lauffähig ist. Der Code wird dabei nicht verändert, nur mit Markern geklammert und um einen Starter ergänzt.

## Eingaben

- **Kennung:** `<kurs>/<nr>`, z. B. `react-basics/03` (Nummer zweistellig)
- **Titel:** kurz, z. B. „DestinationCard bauen“
- **Inhalt:** welcher Code zur Lösung gehört (Komponente, Funktion, Stellen). Unklar → nachfragen, nicht raten.

## 1. Marker im Code setzen

Format und Regeln stehen in `CLAUDE.md` und `docs/ROADMAP.md` (Abschnitte „Aufgaben-Marker“ und „Kombination“).

```tsx
/** @exercise-begin react-basics/03 DestinationCard bauen */
/** @solution-start */
…bestehender Lösungscode…
/** @solution-end */
/** @exercise-starter
…Starter mit TODO-Kommentar…
*/
/** @exercise-end */
```

- Jede betroffene Stelle bekommt einen eigenen Block mit derselben Kennung.
- Starter: minimal, kompilierbar (`return null`, leere Funktion mit passendem Rückgabetyp), mit `// TODO: Aufgabe <nr> – …`. Sollen die Teilnehmer einen Fehler selbst finden, kein TODO, weil es den Fehler verrät (z. B. `storybook-react/06`).
- Ohne Starter, wenn der Code vor der Lösung einfach fehlen soll.
- Liegt die Stelle in einem Kurs-Block (`@workshop-begin`), den Aufgaben-Block innen verschachteln. Im inaktiven Basic-Block die Marker mit `// ` auskommentieren.
- Keine Aufgaben mit Starter in inaktiven Template-Blöcken.
- Danach Typecheck und Lint der App ausführen.

## 2. Aufgabenblatt schreiben

Datei: `apps/<app>/labs/<kurs>/exercise-<N>-<name>/exercise-<N>-<name>.md`, im Workshop-Repo `labs/exercise-<N>-<name>/exercise-<N>-<name>.md`.

`<N>` ist die Aufgabennummer ohne führende Null, `<name>` in kebab-case. Nur die Kennung im Marker bleibt zweistellig: `storybook-react/06` gehört zu `exercise-6-<name>` und zum Lösungs-Branch `solution-6-<name>`.

Format wie die Vorlage der Workshop-Präsentationen (`aufgabe-vorlage.md` im Skill `new-exercise`):

````markdown
- [{{N}}. {{Titel der Übung}}](#{{anker-der-uebung}})
  - [{{N}}.1 {{Teilaufgabe}}](#{{anker-der-teilaufgabe-1}})
  - [{{N}}.2 {{Teilaufgabe}}](#{{anker-der-teilaufgabe-2}})

Bearbeitungszeit: {{Minuten}} Minuten

The solution branch for the whole lab is `solution-{{N}}-{{name}}`

# {{N}}. {{Titel der Übung}}

{{Kurze Einleitung: worum es geht und womit gestartet wird.}}

## {{N}}.1 {{Teilaufgabe}}

{{Aufgabenstellung, gern als Aufzählung mit konkreten, prüfbaren Anforderungen:}}

- {{Anforderung}}
- {{Anforderung}}

<details>
<summary>Show solution</summary>
<p>

**/{{pfad/ab/projektwurzel/Datei.tsx}}**

```
{{Lösungscode}}
```

</p>
</details>

## {{N}}.2 {{Teilaufgabe}}

{{Aufgabenstellung}}

<details>
<summary>Show solution</summary>
<p>

### {{Variante A, optional – unnummeriert}}

**/{{pfad/ab/projektwurzel/Datei.tsx}}**

```
{{Lösungscode}}
```

### {{Variante B, optional}}

**/{{pfad/ab/projektwurzel/Datei.tsx}}**

```
{{Lösungscode}}
```

</p>
</details>
````

- Inhaltsverzeichnis: Anker passend zu den Überschriften (GitHub-Schreibweise), Linktext = Überschrift.
- In der Einleitung steht, welcher Stand vorausgesetzt wird (Lösungs-Branch der vorherigen Aufgabe, bei Aufgabe 1 `main`) und wo die Aufgabe ansetzt.
- Anforderungen als prüfbare Aufzählung, der Code im Lösungsblock stimmt wörtlich mit dem Lösungs-Branch überein.
- Leerzeilen um Pfad und Codeblock, sonst rendert GitHub das Markdown im `<details>` nicht.
- Gibt es eine HTML-Vorlage für die Aufgabe, im selben Ordner ablegen und in der Einleitung verlinken.
- Sprache Deutsch (Satz zum Lösungs-Branch und „Show solution“ auf Englisch), Code-Bezeichner wie im Projekt.

## 3. Übersicht aktualisieren

`apps/<app>/labs/<kurs>/README.md`: Tabelle aller Aufgaben des Kurses mit Nummer, Titel, Link zum Aufgabenblatt und Lösungs-Branch – sortiert nach Nummer.

## Umnummerieren oder Entfernen

- Kennungen in allen Markern, den Ordner- und Dateinamen `exercise-<N>-<name>`, den Verweisen im Aufgabenblatt und in der Übersicht gemeinsam anpassen.
- Beim Entfernen: Marker und Starter entfernen, Lösungscode stehen lassen, Ordner und Übersichtszeile entfernen.

## Abschluss

Kurz melden: geänderte Dateien, Kennung, ob Typecheck und Lint fehlerfrei sind.
