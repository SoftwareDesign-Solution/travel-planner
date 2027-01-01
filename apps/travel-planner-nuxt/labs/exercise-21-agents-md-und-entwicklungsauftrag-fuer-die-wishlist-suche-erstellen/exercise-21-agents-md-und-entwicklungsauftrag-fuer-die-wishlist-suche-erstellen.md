- [21. AGENTS.md und Entwicklungsauftrag für die Wishlist-Suche erstellen](#21-agentsmd-und-entwicklungsauftrag-für-die-wishlist-suche-erstellen)
  - [21.1 Projektregeln in AGENTS.md festhalten](#211-projektregeln-in-agentsmd-festhalten)
  - [21.2 Entwicklungsauftrag schreiben](#212-entwicklungsauftrag-schreiben)

Bearbeitungszeit: 25 Minuten

# 21. AGENTS.md und Entwicklungsauftrag für die Wishlist-Suche erstellen

In dieser Aufgabe halten Sie die Regeln des Projekts schriftlich fest und formulieren einen Entwicklungsauftrag. Beides verwendet der Agent in Aufgabe 22.

**Ausgangslage**

- Das Projekt hat noch keine `AGENTS.md`.
- Die Wishlist-Seite lädt alle Einträge und filtert sie im Browser.
- Im Lab-Ordner liegt `auftrag-vorlage.md` mit den Abschnitten eines Entwicklungsauftrags.

## 21.1 Projektregeln in AGENTS.md festhalten

1. Erstellen Sie `AGENTS.md` im Hauptordner mit diesen Abschnitten:
   - eine kurze Beschreibung des Projekts und die verwendeten Technologien
   - die Verzeichnisse mit ihrer Aufgabe
   - Regeln für Composables, Zustand und das Laden von Daten
   - Regeln für Server-Endpunkte und Datenzugriff
   - Regeln für die Sicherheit
   - Befehle, mit denen der Agent seine Arbeit prüft, und wann er welchen MCP-Server verwendet
2. Formulieren Sie jede Regel so, dass Sie ihre Einhaltung im Code nachprüfen können.
3. Starten Sie eine neue Sitzung und fragen Sie den Agenten: „Woher bekommt ein Endpunkt in diesem Projekt die Benutzer-ID?“

**Akzeptanzkriterien**

- [ ] Alle genannten Verzeichnisse und Befehle gibt es wirklich.
- [ ] Die Regeln nennen `requireUserSession`, den Filter nach `userId` und den Zustand auf oberster Ebene aus Aufgabe 20.
- [ ] Der Agent beantwortet die Frage mit Ihrer Regel.
- [ ] Die Datei enthält keine Zugangsdaten.

**Hinweise**

- „Schreibe sicheren Code“ hilft dem Agenten nicht. „Jede Abfrage persönlicher Daten filtert nach `userId`“ schon.
- Halten Sie die Datei kurz. Sie wird bei jeder Sitzung vollständig gelesen.
- Lassen Sie den Agenten gern einen Entwurf schreiben. Prüfen Sie dann jede Zeile, denn Fehler in dieser Datei wiederholen sich in jeder Änderung.
- Liest Ihr Agent keine `AGENTS.md`, legen Sie eine Datei mit dem passenden Namen an, die darauf verweist. Für Claude Code genügt eine `CLAUDE.md` mit der Zeile `@AGENTS.md`.
- Dokumentation: [agents.md](https://agents.md)

<details>
<summary>Show solution</summary>
<p>

**/AGENTS.md**

```markdown
# Travel Planner

Webanwendung für Reiseziele, eine persönliche Wishlist und Reisepläne. Benutzer sehen nur ihre eigenen Daten.

## Technologie

- Nuxt 4 mit Server-Rendering, Vue 3, TypeScript, Nuxt UI und Tailwind CSS
- PostgreSQL mit Drizzle, Anmeldung mit `nuxt-auth-utils`
- pnpm als Paketmanager. Installiere keine neuen Pakete ohne Rückfrage.

## Verzeichnisstruktur

- `app/pages/` – Seiten; `(protected)` nur mit Anmeldung
- `app/components/` – fachliche Komponenten, automatisch importiert
- `app/composables/` – Daten und gemeinsamer Zustand
- `layers/ui/` – allgemeine Bausteine der Oberfläche und Gestaltung
- `modules/` – eigene Nuxt-Module
- `server/api/` – Endpunkte
- `server/services/` – Datenzugriff
- `server/db/drizzle/` – Tabellen, Migrationen und Seed
- `shared/` – Zod-Schemas, Typen und Hilfsfunktionen für Browser und Server

## Oberfläche

- Verwende vorhandene Komponenten und Hilfsfunktionen, bevor du neue schreibst.
- Lade Daten beim Rendern mit `useFetch` oder `useAsyncData`, nach Klicks mit `$fetch`.
- Aktualisiere die Wishlist nach Änderungen mit `refreshNuxtData('wishlist')`.
- Gemeinsamer Zustand nur mit `useState`. Kein `ref` und keine veränderliche Variable außerhalb einer Funktion.

## Endpunkte und Datenzugriff

- Datenbankabfragen stehen nur in `server/services/`.
- Reihenfolge im Endpunkt: `requireUserSession`, Eingaben mit Zod prüfen, Service aufrufen.
- Ändere die Datenbank nur über `pnpm db:generate` und `pnpm db:migrate`. Bearbeite keine vorhandene Migration.

## Sicherheit

- Die Benutzer-ID kommt immer aus `requireUserSession`, nie aus Adresse oder Body.
- Jede Abfrage persönlicher Daten filtert nach `userId`. Fremde IDs beantwortet der Endpunkt mit 404.
- Verwende die Abfragefunktionen von Drizzle. Setze Eingaben nie mit `sql.raw` zusammen.
- Persönliche Antworten nicht zwischenspeichern, weder mit `routeRules` noch mit `defineCachedFunction`.
- Geheimnisse stehen in der privaten `runtimeConfig`. Lies keine `.env` und gib keine Zugangsdaten aus.

## Prüfen

- Kein `any`, kein `@ts-nocheck`, keine abgeschalteten Lint-Regeln.
- Führe vor dem Abschluss `pnpm typecheck`, `pnpm lint` und `pnpm build` aus.
- Bei Fehlern auf dem Server zuerst die Meldungen in den Nuxt DevTools lesen, bei Hydration-Warnungen die Konsole über Playwright.
- Fasse am Ende zusammen, was du geändert hast und was offen ist.
```

</p>
</details>

## 21.2 Entwicklungsauftrag schreiben

Ihr Auftrag lautet in einem Satz: Suche, Saison, Tags und Sortierung der Wishlist laufen künftig in der Datenbank.

1. Kopieren Sie `auftrag-vorlage.md` nach `docs/auftrag-wishlist-suche.md` und füllen Sie alle Abschnitte aus.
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

**/docs/auftrag-wishlist-suche.md**

```markdown
# Auftrag: Suche in der Wishlist in die Datenbank verlagern

## Ziel

Als Benutzer möchte ich meine Wishlist durchsuchen, filtern und sortieren, auch wenn sie viele Einträge hat.

## Ausgangslage

`wishlist.vue` lädt mit `useWishlist` alle Einträge und filtert sie mit `filterDestinations` im Browser.

## Umfang

- Neuer Endpunkt `GET /api/wishlist/search`. Suche, Saison, Tags und Sortierung laufen in der Abfrage in `server/services/wishlist.service.ts`.
- Die Suche verhält sich wie `matchesSearch`: Teiltreffer in Titel, Land und Beschreibung, Groß- und Kleinschreibung egal.
- Ein Eintrag passt nur, wenn er alle gewählten Tags hat.
- Der Endpunkt prüft die Suchparameter mit Zod.
- Adresse und Filterleiste bleiben unverändert (`parseFilterParams`, `DestinationFilters`).

## Nicht Teil des Auftrags

- Paginierung
- Der Katalog unter `/destinations`
- Neue Pakete, weitere Endpunkte

## Rahmenbedingungen

- Es gelten die Regeln aus `AGENTS.md`.
- Anzahl und Tags in der Filterleiste kommen weiterhin aus `useWishlist`, nicht aus den Treffern.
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
