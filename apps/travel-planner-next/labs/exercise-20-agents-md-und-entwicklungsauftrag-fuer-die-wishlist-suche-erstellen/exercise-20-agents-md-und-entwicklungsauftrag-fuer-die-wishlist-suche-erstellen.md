- [20. AGENTS.md und Entwicklungsauftrag für die Wishlist-Suche erstellen](#20-agentsmd-und-entwicklungsauftrag-für-die-wishlist-suche-erstellen)
  - [20.1 Projektregeln in AGENTS.md festhalten](#201-projektregeln-in-agentsmd-festhalten)
  - [20.2 Entwicklungsauftrag schreiben](#202-entwicklungsauftrag-schreiben)

Bearbeitungszeit: 35 Minuten

# 20. AGENTS.md und Entwicklungsauftrag für die Wishlist-Suche erstellen

In dieser Aufgabe halten Sie die Regeln des Projekts schriftlich fest und formulieren einen Entwicklungsauftrag. Beides verwendet der Agent in Aufgabe 21.

**Ausgangslage**

- `AGENTS.md` enthält bisher nur den Block von Next.js.
- Die Wishlist-Seite lädt alle Einträge und filtert sie im Arbeitsspeicher.
- Im Lab-Ordner liegt `auftrag-vorlage.md` mit den Abschnitten eines Entwicklungsauftrags.

## 20.1 Projektregeln in AGENTS.md festhalten

1. Ergänzen Sie `AGENTS.md` **oberhalb** des Blocks von Next.js um diese Abschnitte:
   - eine kurze Beschreibung des Projekts und die verwendeten Technologien
   - die Verzeichnisse unter `src` mit ihrer Aufgabe
   - Regeln für Server und Client Components
   - Regeln für Datenzugriff und Server Actions
   - Regeln für die Sicherheit
   - Befehle, mit denen der Agent seine Arbeit prüft
2. Formulieren Sie jede Regel so, dass Sie ihre Einhaltung im Code nachprüfen können.
3. Starten Sie eine neue Sitzung und fragen Sie den Agenten: „Woher bekommt eine Server Action in diesem Projekt die Benutzer-ID?“

**Akzeptanzkriterien**

- [ ] Alle genannten Verzeichnisse und Befehle gibt es wirklich.
- [ ] Die Regeln nennen `verifySession`, den Filter nach `userId` und das Aktualisieren des Caches.
- [ ] Der Agent beantwortet die Frage mit Ihrer Regel.
- [ ] Die Datei enthält keine Zugangsdaten.

**Hinweise**

- „Schreibe sicheren Code“ hilft dem Agenten nicht. „Jede Abfrage persönlicher Daten filtert nach `userId`“ schon.
- Halten Sie die Datei kurz. Sie wird bei jeder Sitzung vollständig gelesen.
- Lassen Sie den Agenten gern einen Entwurf schreiben. Prüfen Sie dann jede Zeile, denn Fehler in dieser Datei wiederholen sich in jeder Änderung.
- `pnpm test` ergänzen Sie, sobald es in Aufgabe 24 die ersten Tests gibt.
- Dokumentation: [agents.md](https://agents.md)

<details>
<summary>Show solution</summary>
<p>

**/AGENTS.md** (oberhalb des Blocks von Next.js)

```markdown
# Travel Planner

Webanwendung für Reiseziele, eine persönliche Wishlist und Reisepläne. Benutzer sehen nur ihre eigenen Daten.

## Technologie

- Next.js 16 mit App Router und Cache Components, React 19, TypeScript, Tailwind CSS
- PostgreSQL mit Drizzle
- pnpm als Paketmanager. Installiere keine neuen Pakete ohne Rückfrage.

## Verzeichnisstruktur

- `src/app/` – Seiten, Layouts und Route Handlers
- `src/components/` – Komponenten, die mehrere Seiten nutzen; `ui/` allgemeine Bausteine, `wishlist/`, `trips/` je Funktion
- `src/actions/` – Server Actions
- `src/services/` – Datenzugriff, nur auf dem Server
- `src/schemas/` – Zod-Schemas und Typen
- `src/db/` – Tabellen, Migrationen, Client und Seed
- `src/lib/` – Session, Passwort und Weiterleitung
- `src/utils/` – reine Hilfsfunktionen

## Komponenten

- Erstelle Server Components. `'use client'` nur für State, Event Handler und Browser-APIs.
- Übergib Client Components nur die Felder, die sie brauchen.
- Verwende vorhandene Komponenten und Hilfsfunktionen, bevor du neue schreibst.

## Datenzugriff und Server Actions

- Datenbankabfragen stehen nur in `src/services/`. Jede Datei dort importiert `server-only`.
- Ändere Daten über Server Actions. Reihenfolge: `verifySession`, Eingaben mit Zod prüfen, Service aufrufen, Cache aktualisieren.
- Nach Änderungen an der Wishlist: `updateTag` mit `wishlist:<userId>`.
- Ändere die Datenbank nur über `pnpm db:generate` und `pnpm db:migrate`. Bearbeite keine vorhandene Migration.

## Sicherheit

- Die Benutzer-ID kommt immer aus `verifySession`, nie aus Adresse, Formular oder Parametern vom Client.
- Jede Abfrage persönlicher Daten filtert nach `userId`.
- Verwende die Abfragefunktionen von Drizzle. Setze Eingaben nie mit `sql.raw` zusammen.
- Funktionen mit `'use cache'` bekommen die `userId` als Argument, wenn das Ergebnis persönlich ist.
- Lies keine `.env` und gib keine Zugangsdaten aus.

## Qualität

- Kein `any`, kein `@ts-ignore`, keine abgeschalteten Prüfungen.
- Führe vor dem Abschluss `pnpm typecheck`, `pnpm lint` und `pnpm build` aus.
- Fasse am Ende zusammen, was du geändert hast und was offen ist.
```

</p>
</details>

## 20.2 Entwicklungsauftrag schreiben

Ihr Auftrag lautet in einem Satz: Suche, Saison, Tags und Sortierung der Wishlist laufen künftig in der Datenbank.

1. Kopieren Sie `auftrag-vorlage.md` nach `docs/auftrag-wishlist-filter.md` und füllen Sie alle Abschnitte aus.
2. Beschreiben Sie das bisherige Verhalten genau. Sehen Sie sich dafür `matchesSearch`, `matchesTags` und `sortDestinations` in `filter-destinations.ts` an.
3. Formulieren Sie mindestens fünf Akzeptanzkriterien mit Gegeben, Wenn und Dann. Mindestens eines prüft fremde Daten, eines eine Suche ohne Treffer.
4. Grenzen Sie ab, was **nicht** zum Auftrag gehört.
5. Tauschen Sie den Auftrag mit einer anderen Person. Notieren Sie sich gegenseitig, welche Entscheidungen noch offen sind.

**Akzeptanzkriterien**

- [ ] Der Auftrag nennt vorhandene Dateien und Funktionen.
- [ ] Jedes Akzeptanzkriterium lässt sich im Browser prüfen.
- [ ] Es ist klar, woher die Benutzer-ID kommt.
- [ ] Es ist klar, was bei leerer Wishlist und bei einer Suche ohne Treffer erscheint.
- [ ] Der Auftrag verlangt zuerst einen Plan.

**Hinweise**

- Legen Sie Verhalten fest, nicht die Umsetzung. „Teiltreffer, Groß- und Kleinschreibung egal“ ist besser als „benutze `ILIKE`“.
- Ein Detail, das leicht untergeht: Die Tags in der Filterleiste kommen aus **allen** Einträgen. Kämen sie nur aus den Treffern, verschwänden gewählte Tags.
- Dokumentation: [Gherkin](https://cucumber.io/docs/gherkin/reference/)

<details>
<summary>Show solution</summary>
<p>

**/docs/auftrag-wishlist-filter.md**

```markdown
# Auftrag: Filterung der Wishlist in die Datenbank verlagern

## Ziel

Als Benutzer möchte ich meine Wishlist durchsuchen, filtern und sortieren, ohne dass dafür alle Einträge geladen werden.

## Ausgangslage

`wishlist/page.tsx` lädt mit `getWishlist` alle Einträge und filtert sie mit `filterDestinations` im Arbeitsspeicher.

## Umfang

- Suche, Saison, Tags und Sortierung laufen in der Datenbankabfrage in `src/services/wishlist.service.ts`.
- Die Suche verhält sich wie `matchesSearch`: Teiltreffer in Titel, Land und Beschreibung, Groß- und Kleinschreibung egal.
- Ein Eintrag passt nur, wenn er alle gewählten Tags hat.
- Adresse und Filterleiste bleiben unverändert (`parseFilterParams`, `UrlDestinationFilters`).

## Nicht Teil des Auftrags

- Paginierung
- Der Katalog unter `/destinations`
- Neue Pakete, neue Route Handlers

## Rahmenbedingungen

- Es gelten die Regeln aus `AGENTS.md`.
- Die Tags in der Filterleiste kommen aus allen Einträgen des Benutzers, nicht nur aus den Treffern.
- `%` und `_` im Suchbegriff sind normale Zeichen.

## Akzeptanzkriterien

| Gegeben | Wenn | Dann |
| --- | --- | --- |
| Lissabon und Kyoto in der Wishlist | Suche nach „lissabon“ | nur Lissabon erscheint |
| Kyoto in der Wishlist | Suche nach „Japan“ | Kyoto erscheint |
| ein aktiver Filter | Suchfeld leeren | alle Einträge erscheinen |
| kein Eintrag aus Island | Suche nach „Island“ | „Keine passenden Einträge“ erscheint |
| Kreta nur in einer fremden Wishlist | Suche nach „Kreta“ | „Keine passenden Einträge“ erscheint |
| leere Wishlist | Aufruf mit `?search=kyoto` | „Deine Wishlist ist noch leer“ erscheint |
| beliebige Einträge | Suche nach „%“ | keine Treffer |

## Vorgehen

1. Erstelle zuerst einen Plan. Ändere noch keine Dateien.
2. Nenne betroffene Dateien, Annahmen und offene Fragen.
3. Setze den Plan erst nach meiner Freigabe um.
```

</p>
</details>
