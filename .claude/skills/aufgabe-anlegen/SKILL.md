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
- Starter: minimal, kompilierbar (`return null`, leere Funktion mit passendem Rückgabetyp), mit `// TODO: Aufgabe <nr> – …`.
- Ohne Starter, wenn der Code vor der Lösung einfach fehlen soll.
- Liegt die Stelle in einem Kurs-Block (`@workshop-begin`), den Aufgaben-Block innen verschachteln. Im inaktiven Basic-Block die Marker mit `// ` auskommentieren.
- Keine Aufgaben mit Starter in inaktiven Template-Blöcken.
- Danach Typecheck und Lint der App ausführen.

## 2. Aufgabenblatt schreiben

Datei: `apps/<app>/labs/exercises/exercise-<nr>-<slug>/README.md`

```markdown
# Aufgabe <nr> – <Titel>

**Kurs:** <kurs> · **Ausgangsstand:** `solution/<nr-1>` (bei Aufgabe 01: `main`) · **Lösung:** `solution/<nr>-<slug>`

## Ziel
Was am Ende funktioniert – ein bis zwei Sätze.

## Lernziel
Welches Konzept geübt wird (z. B. Props, useEffect, computed).

## Ausgangslage
Was bereits vorhanden ist und wo die Aufgabe ansetzt (Dateien, TODO-Kommentare).

## Aufgabe
1. Konkreter Schritt
2. Konkreter Schritt
3. …

## Akzeptanzkriterien
- [ ] Prüfbares Kriterium
- [ ] Prüfbares Kriterium

## Hinweise
- Tipps, Stolperfallen, Links zur offiziellen Doku

## Zusatzaufgabe (optional)
- Erweiterung für schnelle Teilnehmer
```

- Gibt es eine HTML-Vorlage für die Aufgabe, im selben Ordner ablegen und im Abschnitt „Ausgangslage“ verlinken.
- Sprache Deutsch, Code-Bezeichner wie im Projekt.

## 3. Übersicht aktualisieren

`apps/<app>/labs/exercises/README.md`: Tabelle aller Aufgaben je Kurs mit Nummer, Titel, Link zum Aufgabenblatt und Lösungs-Branch – sortiert nach Kurs und Nummer.

## Umnummerieren oder Entfernen

- Kennungen in allen Markern, den Ordnernamen `exercise-<nr>-<slug>`, den Verweisen im Aufgabenblatt und in der Übersicht gemeinsam anpassen.
- Beim Entfernen: Marker und Starter entfernen, Lösungscode stehen lassen, Ordner und Übersichtszeile entfernen.

## Abschluss

Kurz melden: geänderte Dateien, Kennung, ob Typecheck und Lint fehlerfrei sind.
