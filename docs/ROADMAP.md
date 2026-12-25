# Travel Planner – Entwicklungsroadmap (React · Next.js · Vue · Nuxt)

Sep 18, 2026 · überarbeitet Dec 11, 2026 (Neustart, vertikale Arbeitsweise, Workshop-Bereitstellung)

## Überblick & Ziel

Vier vollständig eigenständige Referenzprojekte in einem Nx-Workspace: `travel-planner-vue`, `travel-planner-react`, `travel-planner-nuxt`, `travel-planner-next`. Fachlich und optisch nahezu identisch, technisch bewusst framework-spezifisch — jedes Projekt trägt eigene Typen, Zod-Schemas, Konstanten, Hilfsfunktionen, Demodaten und eine eigene Backend-Anbindung.

Es gibt weder eine `libs/shared`-Library noch ein zentrales `travel-planner-api`-Projekt (Ausnahme: `travel-planner-next`, siehe Phase 3). Jedes Projekt soll sich ohne versteckte Workspace-Abhängigkeit herauslösen lassen, weil daraus später ein eigenständiges Schulungsprojekt entsteht.

Der Nx-Workspace ist ausschließlich für Manuels eigene Entwicklung der vier Referenzprojekte gedacht — hauptsächlich aus GitHub-Organisationsgründen (ein Repository statt vier), nicht als fachliche Notwendigkeit. Workshop-Teilnehmer bekommen kein Nx-Setup zu Gesicht: Jeder Kurs erhält ein eigenständiges, aus dem jeweiligen Referenzprojekt abgeleitetes Projekt (siehe Phase 15).

### Neustart (Entscheidung vom 11.12.2026)

- Der Workspace wird in einem **neuen Repository** `travel-planner` neu aufgebaut. Das bisherige Repository wird in `travel-planner-sandbox` umbenannt und bleibt als **Testumgebung** erhalten — z. B. zum gefahrlosen Ausprobieren von Export-Skript, Basic-Umbau und Dependency-Updates. Aus der Sandbox werden nur bewusst geprüfte Dinge übernommen (Tailwind-Mockup, `data.json`, Zod-Schemas), kein Code ungesehen.
- **Vertikale Arbeitsweise:** Eine App wird von A bis Z fertiggestellt (inkl. Workshop-Ableitung), bevor die nächste beginnt — statt jeden Schritt parallel in allen vier Apps auszuführen.
- **Reihenfolge: React → Next.js → Vue → Nuxt.** React zuerst, weil es Manuels Alltags-Framework ist und die erste Referenz damit am schnellsten und saubersten entsteht. Die Paare React → Next.js und Vue → Nuxt bleiben erhalten; Next.js legt Drizzle-Schema und Migrationen an, bevor Nuxt sie nur noch spiegelt. Ab Vue kann Claude Code die fertigen React-Komponenten als Vorlage übersetzen.
- **Marker statt Git-Checkpoints** (siehe Commit-Konvention): Kurs-Varianten und Workshop-Aufgaben werden im Code markiert; daraus erzeugt das Export-Skript Starter-Stände und Lösungs-Branches automatisch.

### Commit-Konvention

Conventional Commits: `type(scope): message`

| Typ | Verwendung |
| --- | --- |
| `feat` | Neue Funktion |
| `fix` | Fehlerbehebung |
| `refactor` | Umstrukturierung ohne fachliche Änderung |
| `style` | Styling und rein visuelle Änderungen |
| `test` | Tests |
| `docs` | Dokumentation |
| `chore` | Tooling, Abhängigkeiten und Konfiguration |
| `ci` | CI/CD-Konfiguration |

Scopes: `workspace, vue, react, nuxt, next, e2e, ci, docs, design, models, api, tooling, nx, workshops`

Jeder Roadmap-Punkt sollte einen eigenständig lauffähigen Commit ergeben; reine Folgekorrekturen können in den zugehörigen Commit aufgenommen werden, solange er noch nicht veröffentlicht wurde.

### Commits beim Bauen

- Die Commit-Reihenfolge gibt die Roadmap vor. Basic- und Advanced-Inhalte entstehen dabei gemischt; getrennt werden sie über Workshop-Marker im Code (siehe unten), nicht über die Historie.
- Commits bleiben klein und fachlich abgeschlossen (ein Roadmap-Punkt = ein Commit).
- Die Git-Historie dient nur der eigenen Nachvollziehbarkeit. Workshop-Stände (Kurs, Starter, Lösungen) werden ausschließlich aus dem aktuellen Stand und den Markern im Code erzeugt — es gibt keine Aufgaben-Tags in Git.

**Faustregel:** Alles erst lauffähig programmieren. **Kurs-Varianten (Basic/Advanced) beim Ersetzen markieren, Aufgaben am Ende.**

### Workshop-Marker (Basic/Advanced)

Bei React und Vue liegen Basic- und Advanced-Variante **in derselben Datei**. Es gibt keine doppelten Dateien mit `.basic`/`.advanced`-Suffix, und Custom Hooks/Composables werden nicht als Varianten-Mechanismus missbraucht (sie sind erst in späteren Kapiteln Thema). Die Varianten werden als Blöcke im TSDoc-Format markiert (ersetzt das frühere `// BASIC:`/`// ADVANCED:`):

```ts
/** @workshop-begin vue-advanced Destinations mit useQuery laden */
const { data: destinations, error, status, refetch } = useDestinationsQuery()
/** @workshop-end */

/** @workshop-begin vue-basics Destinations in onMounted laden */
// const destinations = ref<Destination[]>([])
// onMounted(async () => {
//   destinations.value = await getDestinations()
// })
/** @workshop-end */
```

```vue
<!-- @workshop-begin vue-advanced -->
<button type="button" @click="refetch()">Erneut versuchen</button>
<!-- @workshop-end -->
```

```tsx
{/* @workshop-begin react-advanced */}
<ProtectedRoute>…</ProtectedRoute>
{/* @workshop-end */}
```

**Regeln:**

- Bezeichner: `vue-basics`, `vue-advanced`, `react-basics`, `react-advanced` (später bei Bedarf auch `next-…`, `nuxt-…`). Code ohne Marker gilt für alle Kurse des Frameworks.
- Sonderfall `storybook-react`: baut auf dem Advanced-Stand auf. Der Storybook-Export enthält die Blöcke und Dateien von `react-advanced` **und** von `storybook-react`; alle anderen Exporte lassen `storybook-react` weg. Storybook-Dateien (`.storybook/`, `*.stories.*`, `*.mdx`) brauchen keinen Kurs-Marker (siehe Storybook unter Phase 4). Andere TS-Dateien, die nur Storybook braucht (z. B. `src/mocks/` mit den MSW-Handlern), bekommen den Header `@workshop storybook-react`; Code nur für Storybook in einer gemeinsamen Datei steht in einem Block `@workshop-begin storybook-react`.
- Dateien ohne Kommentar-Header (JSON wie `package.json`, `.env.example`, `public/mockServiceWorker.js`) können keinen Tag tragen. Sie stehen in `tools/workshop-files.json`: je Kurs Dateimuster, Scripts, Nx-Targets, Pakete und `package.json`-Schlüssel, die nur dieser Kurs bekommt (z. B. für `storybook-react` die Scripts `chromatic`, `build-storybook`, `test-storybook`, die Targets `storybook` und `chromatic`, die Pakete `@chromatic-com/storybook`, `chromatic`, `msw`, `msw-storybook-addon`, `remark-gfm`, den Schlüssel `msw` und `.env.example` mit `CHROMATIC_PROJECT_TOKEN`). Das Export-Skript liest die Liste zusammen mit den Markern.
- Im Referenzprojekt ist **immer die Advanced-Variante aktiv**; der Code im Basic-Block wird **zeilenweise mit `// ` auskommentiert** (kein Block-Kommentar, siehe „Kombination“).
- Jeder Marker steht als eigene Zeile in einem eigenen Kommentar.
- Liegt eine ganze Datei nur in einem Kurs, steht der Tag im Datei-Header: `/** @workshop vue-advanced */` (z. B. Pinia-Colada-Queries, Redux-Slices, Wishlist-Feature). Bei Vue-SFCs am Anfang von `<script setup>`.
- Gehört eine Datei zu mehreren (aber nicht allen) Kursen, steht je Kurs eine eigene `@workshop`-Zeile im Header; die Datei bleibt in jedem genannten Kurs erhalten. Eine Datei ohne `@workshop`-Zeile gilt für alle Kurse des Frameworks.
- Imports, die nur eine Variante braucht, werden ebenfalls in den jeweiligen Block gelegt.
- `@workshop`, `@workshop-begin` und `@workshop-end` sind in einer `tsdoc.json` registriert, damit `eslint-plugin-tsdoc` sie nicht als unbekannt meldet.
- Next.js und Nuxt sind Einzelkurse und brauchen keine Marker.
- **Zeitpunkt:** Eine Basic-Variante wird in dem Moment markiert, in dem sie ersetzt wird (z. B. Laden per `useEffect` → Redux Toolkit). Der alte Code existiert dann noch und läuft; nachträglich müsste er neu geschrieben werden.

### Kurszuordnung Vue (Basics/Advanced)

Entscheidung vom 18.12.2026 – gleiche Funktionen in beiden Kursen, unterschiedliche Umsetzung. Der Endstand im Referenzprojekt ist immer Advanced:

| Thema | Basics | Advanced |
| --- | --- | --- |
| Daten laden und speichern | axios-Service direkt in der Seite, lokale `ref`s | Pinia Colada (`useQuery`/`useMutation`), aktiv |
| `useQuery` für den Katalog (`useDestinationsQuery`) | Aufgabe mit Lösung (Aufgaben-Marker in Phase 15) | ✓ |
| `useQuery` mit Key pro Benutzer (`useWishlistQuery`), `useMutation` mit Cache-Update | – | ✓ |
| Pinia-Stores (`auth.store.ts`, `wishlist.store.ts`) | – | Zwischenschritt vor Pinia Colada, `@workshop vue-advanced` |
| Sitzung | `saveSession`/`loadSession`/`clearSession` aus `utils/auth-storage.ts` (local- bzw. sessionStorage); Header und Guard lesen `loadSession()`, Abmelden lädt den Katalog neu | `useAuthStore` |

Kommentare an den Varianten: „Basics“ für die Variante ohne Store, „Advanced (vor Pinia Colada)“ für die Store-Variante, aktiv bleibt Pinia Colada. Ob `useMutation` in einfacher Form (Login ohne Cache) zusätzlich in Basics vorkommt, ist offen (siehe Offene Punkte).

### Kapitel-Tags (`@chapter`)

Zusätzlich zum Kurs kann der Datei-Header das Kapitel und Unterthema eines Workshops nennen (Entscheidung vom 17.12.2026):

```ts
/**
 * DestinationsPage-Stories – Katalogseite mit simulierter API (MSW).
 *
 * @workshop storybook-react
 * @chapter storybook-react mocking/msw
 */
```

**Regeln:**

- Format: `@chapter <kurs> <kapitel>/<unterthema>` mit stabilen Kennungen statt Nummern oder Folientiteln, damit Umsortieren und Umbenennen im Kapitelplan keine Dateien betrifft.
- Gehört eine Datei zu mehreren Workshops, steht je Workshop eine eigene `@chapter`-Zeile da.
- Die gültigen Kennungen stehen zentral in `tools/workshop-chapters.json` (abgestimmt mit dem Kapitelplan der Folien); ein Prüfskript meldet unbekannte Kennungen und Kapitel ohne zugehörige Datei.
- `@chapter` wird wie `@workshop` in der `tsdoc.json` registriert.
- In MDX-Dateien (TSDoc gibt es dort nicht, HTML-Kommentare sind seit MDX 2 nicht erlaubt) stehen die Tags in einem MDX-Kommentar direkt nach den Imports:

  ```mdx
  {/*
    Farben – Design-Tokens aus `@theme` als Doku-Seite.

    @workshop storybook-react
    @chapter storybook-react docs/mdx
  */}
  ```

- In den Folien steht dieselbe Kennung im Kapitelplan der Workshop-`CLAUDE.md` als `{#<kapitel>/<thema>}` und in der `index.html` als `data-topic` am Thema.
- **Zeitpunkt:** Tags erst setzen, wenn der Kapitelplan eines Workshops steht; zuerst im Storybook-Workshop. Liste und Prüfskript entstehen zusammen mit dem Export-Skript (Phase 15).

### Aufgaben-Marker (Exercises)

Die konkreten Workshop-Aufgaben stehen beim Programmieren noch nicht fest — bekannt ist nur die Agenda. Aufgaben-Marker klammern deshalb nur bereits **fertigen, lauffähigen Code** und werden erst gesetzt, wenn eine App vollständig umgesetzt ist (Phase 15). Der Code selbst ändert sich dabei nicht; Umnummerieren oder Umschneiden von Aufgaben ist reines Textbearbeiten in den Markern.

**Beispiel im Referenzprojekt** (`DestinationCard.tsx`, Aufgabe 03 mit Starter, darin Aufgabe 05 ohne Starter):

```tsx
/** @exercise-begin react-basics/03 DestinationCard bauen */
/** @solution-start */
export function DestinationCard({ destination }: Props) {
  return (
    <article>
      <h3>{destination.title}</h3>
      <p>{destination.description}</p>

      {/* @exercise-begin react-basics/05 Tags anzeigen */}
      {/* @solution-start */}
      <TagList tags={destination.tags} />
      {/* @solution-end */}
      {/* @exercise-end */}
    </article>
  )
}
/** @solution-end */
/** @exercise-starter
export function DestinationCard({ destination }: Props) {
  // TODO: Aufgabe 3 – Karte mit Titel und Beschreibung umsetzen
  return null
}
*/
/** @exercise-end */
```

**Daraus erzeugte Stände im Workshop-Repo:**

`main` sowie `solution-1` und `solution-2` (vor Aufgabe 3):

```tsx
export function DestinationCard({ destination }: Props) {
  // TODO: Aufgabe 3 – Karte mit Titel und Beschreibung umsetzen
  return null
}
```

`solution-3` und `solution-4` (Karte fertig, noch ohne Tags):

```tsx
export function DestinationCard({ destination }: Props) {
  return (
    <article>
      <h3>{destination.title}</h3>
      <p>{destination.description}</p>
    </article>
  )
}
```

`solution-5` (mit Tags):

```tsx
export function DestinationCard({ destination }: Props) {
  return (
    <article>
      <h3>{destination.title}</h3>
      <p>{destination.description}</p>
      <TagList tags={destination.tags} />
    </article>
  )
}
```

**Beispiel in Vue** (Template und `<script setup>`):

```vue
<script setup lang="ts">
/** @exercise-begin vue-basics/04 Suche filtern */
/** @solution-start */
const searchTerm = ref('')
const filteredDestinations = computed(() =>
  destinations.value.filter((d) =>
    d.title.toLowerCase().includes(searchTerm.value.toLowerCase()),
  ),
)
/** @solution-end */
/** @exercise-starter
// TODO: Aufgabe 4 – searchTerm und filteredDestinations anlegen
const filteredDestinations = computed(() => destinations.value)
*/
/** @exercise-end */
</script>

<template>
  <!-- @exercise-begin vue-basics/04 Suche filtern -->
  <!-- @solution-start -->
  <input v-model="searchTerm" type="search" placeholder="Reiseziel suchen" />
  <!-- @solution-end -->
  <!-- @exercise-end -->
</template>
```

**Regeln:**

- `@exercise-begin <kurs>/<nr> <Titel>` und `@exercise-end` klammern eine Aufgabe und stehen **immer als eigene Zeile**.
- `@solution-start` und `@solution-end` umschließen den aktiven Lösungscode. Im Referenzprojekt ist immer die Lösung aktiv.
- `@exercise-starter` ist optional: Der Kommentar enthält das, was **vor** der Lösung dasteht. Fehlt er, steht dort vor der Lösung nichts.
- Stand `solution-<N>`: Aufgaben mit Nummer ≤ N zeigen die Lösung, Aufgaben mit Nummer > N den Starter (oder nichts). `main` zeigt überall den Starter. Der Ausgangspunkt jeder Aufgabe ist damit automatisch die Lösung der vorherigen — einen eigenen „Beginn“-Marker gibt es nicht.
- Kurs-Bezeichner wie bei den Workshop-Markern: `react-basics`, `react-advanced`, `vue-basics`, `vue-advanced`; Einzelkurse `next` und `nuxt` (z. B. `next/03`), Storybook-Kurs `storybook-react` (z. B. `storybook-react/02`). Nummern im Marker zweistellig, in Ordner- und Branch-Namen ohne führende Null: `storybook-react/06` → `labs/exercise-6-<name>/`, `solution-6-<name>`.
- Betrifft eine Aufgabe mehrere Dateien oder Stellen, bekommt jede Stelle einen eigenen Block mit derselben Nummer.
- Spätere Aufgaben dürfen in frühere verschachtelt werden (Erweiterung). Ersetzt eine spätere Aufgabe früheren Code, ist ihr Starter einfach der frühere Code.
- Der Starter muss kompilieren (z. B. `return null`, leere Funktion mit passendem Rückgabetyp). Die Build-Prüfung im Export fängt Fehler ab.
- Workshop-Marker und Aufgaben-Marker dürfen kombiniert werden (siehe „Kombination“).
- Die Marker können mit Claude Code gesetzt werden, z. B. „Aufgabe 3 ist die DestinationCard — markier sie und schreib einen Starter mit TODO“.

#### Ganze Datei als Lösung

Legen die Teilnehmer eine Datei selbst an, ist die ganze Datei die Lösung. Dann steht der Tag im **Datei-Header** (wie `@workshop`; bei Vue-SFCs am Anfang von `<script setup>`, gilt aber für die ganze Datei inkl. Template):

```ts
/**
 * DestinationCard – Karte eines Reiseziels.
 *
 * @workshop react-basics
 * @exercise react-basics/03 DestinationCard bauen
 */
```

- Stand `solution-<N>` mit N < 3 und `main`: Die Datei **fehlt**. Ab `solution-3` ist sie vollständig vorhanden.
- Die Stellen, die die Datei nutzen (Import und Verwendung, Export im Barrel `index.ts`, Eintrag in `routes.ts`), bekommen eigene Blöcke mit derselben Nummer – sonst baut der Stand ohne die Datei nicht.
- Sollen die Teilnehmer mit einem **Gerüst** starten (z. B. Props schon vorhanden, Rest TODO), passt der Header-Tag nicht: Der Header bleibt normal, der Inhalt wird mit den Block-Markern (`@exercise-begin` … `@exercise-starter` … `@exercise-end`) geklammert. Die Datei existiert dann in jedem Stand.
- Faustregel: Datei legen die Teilnehmer selbst an → `@exercise` im Header; Datei bekommen sie als Gerüst → Block-Marker.

#### Teilaufgaben

Teilaufgaben eines Aufgabenblatts bekommen eine Unternummer mit **Punkt**: `03.1`, `03.2`. Eine Nummer ohne Punkt bleibt die ganze Aufgabe.

```tsx
/** @exercise-begin react-basics/03.1 Props und Grundgerüst */
/** @solution-start */
export function DestinationCard({ destination }: Props) {
  return (
    <article>
      <h3>{destination.title}</h3>

      {/* @exercise-begin react-basics/03.2 Beschreibung und Preis */}
      {/* @solution-start */}
      <p>{destination.description}</p>
      <Price value={destination.price} />
      {/* @solution-end */}
      {/* @exercise-end */}
    </article>
  );
}
/** @solution-end */
/** @exercise-starter
export function DestinationCard({ destination }: Props) {
  // TODO: Aufgabe 3.1 – Karte mit Titel anlegen
  return null;
}
*/
/** @exercise-end */
```

- Reihenfolge: `03.1` < `03.2` < `04`. Die Regel „Nummer ≤ Stand zeigt die Lösung“ gilt unverändert.
- Der Export erzeugt standardmäßig **einen Lösungsstand je Aufgabe**: `solution-3-<name>` enthält alle Teilaufgaben von 3. Zwischenstände (`solution-3-1-<name>`) nur, wenn sie ausdrücklich gewünscht sind.
- Teilaufgaben-Marker lohnen sich, wenn das Aufgabenblatt je Teilaufgabe eine eigene (aufklappbare) Lösung zeigt oder Teilaufgaben später umsortiert werden sollen. Hat eine Teilaufgabe keinen eigenen Code-Abschnitt, braucht sie keinen Marker; dann klammert `03` alles.
- Mit ganzen Dateien: Der Header-Tag nennt die Teilaufgabe, in der die Datei entsteht (`@exercise react-basics/03.1 …`); spätere Teilaufgaben klammern ihren Teil in der Datei mit Block-Markern.
- Nummern: Hauptnummer zweistellig, Teilaufgabe einstellig (`03.1`); in Ordner- und Branch-Namen ohne führende Null, Punkt als Bindestrich (`solution-3-1-<name>`).

### Kombination von Workshop- und Aufgaben-Markern

Block-Kommentare (`/* … */`) lassen sich nicht verschachteln — ein `*/` in einem auskommentierten Bereich beendet den äußeren Kommentar vorzeitig. Deshalb gelten drei Regeln:

1. **Jeder Marker steht als eigene Zeile** in einem eigenen Kommentar `/** … */`.
2. **Blöcke werden strikt verschachtelt** und in umgekehrter Reihenfolge geschlossen: Kurs außen → Aufgabe → Lösung innen. Überlappende Blöcke sind nicht erlaubt.
3. **Inaktiver Kurs-Code wird zeilenweise mit `// ` auskommentiert.** Nur der Aufgaben-Starter steht in einem Block-Kommentar.

**Beispiel (Vue, `<script setup>`):**

```ts
/** @workshop-begin vue-advanced Destinations mit useQuery laden */
/** @exercise-begin vue-advanced/03 Destinations mit useQuery laden */
/** @solution-start */
const { data: destinations, error, status, refetch } = useDestinationsQuery()
/** @solution-end */
/** @exercise-starter
// TODO: Aufgabe 3 – Destinations mit useQuery laden
const destinations = ref<Destination[]>([])
*/
/** @exercise-end */
/** @workshop-end */

/** @workshop-begin vue-basics Destinations in onMounted laden */
// /** @exercise-begin vue-basics/02 Destinations laden */
// /** @solution-start */
// const destinations = ref<Destination[]>([])
// onMounted(async () => {
//   destinations.value = await getDestinations()
// })
// /** @solution-end */
// /** @exercise-starter
// // TODO: Aufgabe 2 – Destinations in onMounted laden
// const destinations = ref<Destination[]>([])
// */
// /** @exercise-end */
/** @workshop-end */
```

**Auflösung im Export-Skript in zwei Schritten:**

1. **Kurs auflösen:** fremde Kurs-Blöcke löschen; im eigenen Kurs-Block die führenden `// ` entfernen; Kurs-Marker entfernen.
2. **Aufgaben auflösen:** je Stand (`main`, `solution-<N>`) Lösung oder Starter einsetzen; Aufgaben-Marker entfernen.

**Aufgaben fremder Kurse:** Aufgaben-Marker gehören zu genau einem Kurs (`<kurs>/<nr>`). In den Exporten aller anderen Kurse bleibt die **Lösung** stehen, Starter und Marker werden entfernt; eine Datei mit fremdem `@exercise`-Header bleibt vollständig erhalten. So kann ein Kurs mit einem anderen Ausgangsstand starten, ohne dass ein eigener Kurs-Block nötig ist.

Beispiel: Im Storybook-Workshop startet der Wishlist-Button als Herz ohne zugänglichen Namen; die Teilnehmer benennen ihn in Kapitel 09. In React Basics und Advanced steht immer der Text.

```tsx
/** @exercise-begin storybook-react/06.1 Wishlist-Button benennen */
/** @solution-start */
return (
  <button type="button" onClick={onAdd} aria-label={`${title} zur Wishlist hinzufügen`} className="btn-primary …">
    + Zur Wishlist
  </button>
);
/** @solution-end */
/** @exercise-starter
return (
  <button type="button" onClick={onAdd} className="btn-primary …">
    <span aria-hidden="true">♥</span>
  </button>
);
*/
/** @exercise-end */
```

Ergebnis: `storybook-react` zeigt in `main` und bis `solution-5` das Herz, ab `solution-6` den Text; `react-basics` und `react-advanced` zeigen in jedem Stand den Text.

Ergebnis für `vue-basics`, Stand `solution-2`:

```ts
const destinations = ref<Destination[]>([])
onMounted(async () => {
  destinations.value = await getDestinations()
})
```

**Templates:** HTML-Kommentare (`<!-- … -->`) lassen sich ebenfalls nicht verschachteln. Inaktive Template-Blöcke (Basic-Variante im Template) dürfen deshalb keine Aufgaben mit Starter enthalten. Ist das nötig, wird die Basic-Variante in eine eigene kleine Komponente ausgelagert und die ganze Datei per Header `@workshop vue-basics` markiert.

### CLAUDE.md

Im Repository-Root liegt eine `CLAUDE.md`, an die sich Claude Code bei jedem Schritt hält. Sie enthält mindestens:

- Commit-Konvention (dieser Abschnitt)
- Aktuelle Reihenfolge und welches Framework gerade bearbeitet wird
- **Bewusste Versions-Pins mit Begründung**, die bei Dependency-Updates nicht angehoben werden dürfen: `json-server@0.17.4` und `json-server-auth@2.1.0` (json-server-auth ist mit json-server v1 nicht kompatibel)
- Format und Regeln der Workshop-Marker und Aufgaben-Marker inkl. Faustregel
- Projektstruktur-Regeln (`hooks/` in React, `composables/` in Vue; Next.js und Nuxt nach Framework-Konvention, siehe „Projektstrukturen“)
- Verweis auf die Skills für Workshop-Ableitung und Dependency-Updates (Phase 15)

### Projektstrukturen

Übersicht der vier Apps unter `apps/` (ohne Konfigurationsdateien, Tests und Storys).

**React und Vue: Feature-Ordner.** Das Referenzprojekt ist immer der Advanced-Stand mit Feature-Ordnern; Code außerhalb eines Features importiert nur über dessen `index.ts`. Basics-Exporte erhalten eine flache Struktur, die das Export-Skript erzeugt (Phase 15, `tools/workshop-paths.json`).

```
apps/travel-planner-react/
├─ mock-api/                    # data.json, routes.json (json-server-auth)
├─ .storybook/                  # nur Storybook-Workshop
└─ src/
   ├─ app/                      # App.tsx, router.tsx, store.ts, actions.ts, style.css
   │  ├─ layouts/               # MainLayout.tsx
   │  └─ pages/                 # NotFoundPage.tsx
   ├─ components/               # gemeinsame Komponenten (DestinationCard, Modal, Formularfelder …)
   ├─ features/
   │  └─ <feature>/             # auth, destinations, wishlist
   │     ├─ components/  layouts/  pages/
   │     ├─ hooks/              # Custom Hooks (Advanced)
   │     ├─ services/           # Axios-Aufrufe (<domain>.service.ts)
   │     ├─ store/              # Redux-Slice
   │     ├─ index.ts            # öffentlicher Einstieg
   │     └─ routes.tsx          # Routen des Features (Seiten per lazy)
   ├─ schemas/                  # Zod-Schemas
   ├─ services/                 # api-client.ts, endpoints.ts
   ├─ utils/                    # Formatierung, Filter, Auth-Speicher, JWT
   └─ mocks/                    # MSW-Handler, nur Storybook-Workshop

apps/travel-planner-vue/
├─ mock-api/                    # data.json, routes.json (json-server-auth)
└─ src/
   ├─ app/                      # App.vue, router.ts
   │  ├─ layouts/
   │  └─ pages/                 # NotFoundPage.vue
   ├─ components/               # gemeinsame Komponenten
   ├─ features/
   │  └─ <feature>/             # auth, destinations, wishlist
   │     ├─ components/  layouts/  pages/
   │     ├─ guards/             # Router-Guards (auth)
   │     ├─ queries/            # Pinia Colada useQuery (Advanced)
   │     ├─ mutations/          # Pinia Colada useMutation (Advanced)
   │     ├─ services/           # Axios-Aufrufe (<domain>.service.ts)
   │     ├─ store/              # Pinia-Store (Advanced)
   │     ├─ index.ts            # öffentlicher Einstieg
   │     └─ routes.ts           # Routen des Features (Seiten per () => import())
   ├─ schemas/                  # Zod-Schemas
   ├─ services/                 # api-client.ts, endpoints.ts
   └─ utils/
```

**Next.js und Nuxt: Struktur des Frameworks** (Entscheidung vom 19.12.2026). Kein `features`-Konzept; als Einzelkurse (`next`, `nuxt`) werden sie beim Export nicht umgebaut. Beide gruppieren die Seiten mit denselben Route Groups (`(auth)`, `(main)`, `(protected)`). In Next.js regelt das `layout.tsx` der Gruppe Layout und Schutz; in Nuxt hat eine Gruppe kein eigenes Layout: Login und Registrierung wählen `layout: 'auth'` per `definePageMeta`, die globale Middleware `auth.global.ts` schützt alle Seiten, deren `to.meta.groups` `protected` enthält.

**Server-Seite Next.js und Nuxt (Entscheidung vom 19.12.2026):**

- Gleiche Ressourcen wie die Mock-API von React und Vue: Auth, Destinations (öffentlich), Wishlist (nur eigene Einträge). Nuxt bietet sie als Server-Routen unter `/api/…` an (Seiten lesen per `useFetch`), Next.js liest in Server Components direkt über die Services und schreibt über Server Actions; Route Handlers (`app/api/…/route.ts`) nur, wenn ein Endpunkt von außen gebraucht wird.
- Handler bzw. Actions bleiben dünn: Eingaben mit denselben Zod-Schemas wie im Formular prüfen (Nuxt: `readValidatedBody`, `getValidatedRouterParams`), Benutzer mit `requireUser` holen (ohne Sitzung 401 bzw. Weiterleitung), dann den Service aufrufen.
- Services (`<domain>.service.ts`, einzelne Funktionen) kapseln den Datenzugriff und filtern Wishlist-Abfragen immer nach `userId` – fremde Einträge sind „nicht gefunden“ (wie die `600`-Regel von json-server-auth). Bearbeiten per `PUT`.
- Sitzung in beiden Apps **selbst geschrieben** (verschlüsseltes Cookie; Nuxt mit `useSession` aus h3), damit beide Kurse denselben Mechanismus zeigen. `nuxt-auth-utils` (`useUserSession`, `requireUserSession`) kommt im Nuxt-Workshop nur als Ausblick vor. Drizzle und Prisma entstehen in Next.js und werden nach Nuxt kopiert (siehe Phase 3).

```
apps/travel-planner-next/
├─ drizzle.config.ts            # schema: src/db/drizzle/schemas, out: src/db/drizzle/migrations
└─ src/
   ├─ app/
   │  ├─ layout.tsx             # Root-Layout: <html>, <body>, Schriften, globale CSS
   │  ├─ page.tsx               # / → redirect('/destinations')
   │  ├─ not-found.tsx
   │  ├─ (auth)/                # Route Group ohne Header (React: AuthLayout)
   │  │  ├─ layout.tsx
   │  │  ├─ login/page.tsx      # /login
   │  │  └─ register/page.tsx   # /register
   │  └─ (main)/                # Route Group mit AppHeader (React: MainLayout)
   │     ├─ layout.tsx
   │     ├─ destinations/
   │     │  ├─ page.tsx         # /destinations
   │     │  ├─ loading.tsx
   │     │  └─ [slug]/          # page.tsx, not-found.tsx → /destinations/kyoto
   │     └─ (protected)/        # nur mit Anmeldung
   │        ├─ layout.tsx       # prüft die Sitzung, sonst redirect('/login?redirect=…')
   │        └─ wishlist/
   │           ├─ page.tsx      # /wishlist
   │           └─ _components/  # nur hier genutzt (privater Ordner mit _)
   ├─ components/               # gemeinsame Komponenten
   ├─ actions/                  # Server Actions ('use server'), dünn wie die Nuxt-Handler
   │  ├─ auth.actions.ts        # register, login, logout
   │  └─ wishlist.actions.ts    # add, create, replace (PUT), remove
   ├─ services/                 # Datenzugriff mit Drizzle, <domain>.service.ts ('server-only')
   │  ├─ auth.service.ts
   │  ├─ destination.service.ts # auch direkt aus Server Components gelesen
   │  └─ wishlist.service.ts
   ├─ lib/
   │  ├─ session.ts             # selbst geschrieben: verschlüsseltes Cookie, getSession, requireUser
   │  └─ utils.ts
   ├─ schemas/                  # Zod-Schemas
   ├─ types/
   └─ db/
      ├─ drizzle/
      │  ├─ client.ts           # Verbindung (pg, server-only), lokal oder Neon
      │  ├─ schemas/            # users.ts, destinations.ts, wishlist.ts, trips.ts
      │  ├─ migrations/         # drizzle-kit generate (SQL + meta/)
      │  └─ seed.ts             # pnpm next:db:seed
      ├─ prisma/                # alles zu Prisma: schema.prisma, migrations/, seed.ts, client.ts
      └─ seed/
         └─ destinations.json   # gemeinsame Seed-Daten beider ORMs (aus data.json, ohne Benutzer)

apps/travel-planner-nuxt/
├─ drizzle.config.ts            # schema: server/db/drizzle/schemas, out: server/db/drizzle/migrations
├─ app/
│  ├─ app.vue                   # <NuxtLayout><NuxtPage /></NuxtLayout>
│  ├─ layouts/
│  │  ├─ default.vue            # mit AppHeader (Vue: MainLayout)
│  │  └─ auth.vue               # ohne Header (Vue: AuthLayout)
│  ├─ middleware/
│  │  └─ auth.global.ts         # schützt alle Seiten der Gruppe (protected) über to.meta.groups
│  ├─ pages/                    # Route Groups wie in Next.js (Nuxt ab 3.13)
│  │  ├─ index.vue              # / → navigateTo('/destinations')
│  │  ├─ (auth)/                # definePageMeta({ layout: 'auth' }) je Seite
│  │  │  ├─ login.vue           # /login
│  │  │  └─ register.vue        # /register
│  │  └─ (main)/
│  │     ├─ destinations/
│  │     │  ├─ index.vue        # /destinations
│  │     │  └─ [slug].vue       # /destinations/kyoto
│  │     └─ (protected)/
│  │        └─ wishlist.vue     # /wishlist
│  ├─ error.vue                 # 404 und andere Fehler
│  ├─ components/               # Unterordner erlaubt: destinations/Card.vue → <DestinationsCard>
│  ├─ composables/
│  └─ utils/
├─ shared/                      # für app/ und server/ (Nuxt 4)
│  ├─ schemas/                  # Zod-Schemas
│  └─ types/
└─ server/
   ├─ api/                      # Server-Routen, Methode im Dateinamen
   │  ├─ auth/                  # register.post.ts, login.post.ts, logout.post.ts, me.get.ts
   │  ├─ destinations/          # index.get.ts, [slug].get.ts (öffentlich)
   │  └─ wishlist/              # index.get.ts, index.post.ts, [id].put.ts, [id].delete.ts
   ├─ services/                 # Datenzugriff mit Drizzle, <domain>.service.ts (ausdrücklich importiert)
   │  ├─ auth.service.ts
   │  ├─ destination.service.ts
   │  └─ wishlist.service.ts
   ├─ utils/                    # auto-importiert: db.ts, session.ts (useSession aus h3, requireUser)
   └─ db/
      ├─ drizzle/
      │  ├─ schemas/            # Kopie der Drizzle-Tabellen
      │  └─ migrations/         # Kopie der Migrationen
      ├─ prisma/                # Kopie aus travel-planner-next
      └─ seed/                  # Kopie von seed.ts und destinations.json
```

## Setup-Befehle (pnpm)

Reihenfolge wie unten, alles bezogen auf `pnpm` als Paketmanager. Diese Befehle sind der konkrete Unterbau zu Phase 0 und Phase 1.

**Ablauf (Entscheidung vom 12.12.2026):** In Phase 0 werden **alle vier Plugins und Apps auf einmal** angelegt (Schritte 1–3). Danach beginnt die eigentliche Programmierung vertikal, App für App. Die framework-spezifischen Pakete (Schritte 4–7) werden jeweils zu Beginn des Durchlaufs der App installiert.

**Wo Pakete installiert werden:** Jede App hat eine eigene `package.json` (pnpm-Workspace `apps/*`). Pakete, die eine App braucht, werden **gezielt in diese App** installiert (`pnpm add … --filter <app>`), nicht im Root. So listet jede App genau ihre eigenen Abhängigkeiten, die Apps bleiben eigenständig und das Export-Skript kann die `package.json` der App fast direkt übernehmen. Im Root (`-w`) bleibt nur Workspace-Tooling: `nx`, `@nx/*`-Plugins, `typescript`, `prettier`, ESLint.

Paketnamen für `--filter`: `@travel-planner/travel-planner-react`, `@travel-planner/travel-planner-next`, `@travel-planner/travel-planner-vue`, `@travel-planner/travel-planner-nuxt`.

**1. Nx-Workspace anlegen**

```bash
npx create-nx-workspace@latest travel-planner --packageManager pnpm --skipGit

√ Where would you like to create your workspace? · travel-planner
√ Which starter do you want to use? · custom
√ Speed up GitHub Actions, GitLab CI, and more with Nx Cloud? · skip
√ Help improve Nx by sharing your usage data? · No
```

**1b. Git initialisieren und auf GitHub veröffentlichen**

Voraussetzung: Das bisherige Repository ist bereits in `travel-planner-sandbox` umbenannt, damit der Name `travel-planner` auf GitHub frei ist.

```bash
cd travel-planner
git init -b main
git add .
git commit -m "chore(workspace): initialize nx workspace"
gh repo create SoftwareDesign-Solution/travel-planner --public --source . --push
```

Das Repository ist **public**. Damit sind auch alle Lösungen öffentlich einsehbar (bewusst entschieden; die Workshop-Repos enthalten ohnehin Lösungs-Branches). Zugangsdaten gehören nie ins Repo: `.env` steht ab dem ersten Commit in der `.gitignore`, eingecheckt wird nur `.env.example`.

**2. Pakete installieren**

```bash
pnpm exec nx add @nx/react
pnpm exec nx add @nx/next
pnpm exec nx add @nx/vue
pnpm exec nx add @nx/nuxt
```

Bestätigt: `@nx/nuxt` ist ein offizielles Nx-Plugin (unterstützt Nuxt `^3.0.0 || ^4.0.0`) — die Nuxt-App wird also genauso wie die anderen drei über einen offiziellen Generator angelegt, keine manuelle Registrierung nötig.

**3. Apps generieren**

```bash
pnpm exec nx g @nx/react:application apps/travel-planner-react --style=css --routing=false --bundler=vite --unitTestRunner=vitest --e2eTestRunner=cypress --linter=eslint
pnpm exec nx g @nx/next:application apps/travel-planner-next --style=css --unitTestRunner=vitest --e2eTestRunner=cypress --appDir=true --src=true
pnpm exec nx g @nx/vue:application apps/travel-planner-vue --style=css --bundler=vite --routing=true --unitTestRunner=vitest --e2eTestRunner=cypress
pnpm exec nx g @nx/nuxt:application apps/travel-planner-nuxt --style=css --unitTestRunner=vitest --e2eTestRunner=cypress
```

Fragt Nx trotzdem nach: überall **css** (Entscheidung vom 12.12.2026, kein SCSS – Tailwind 4 ist nicht für den Einsatz mit Sass ausgelegt), React-Routing **No** (der Generator würde das veraltete `react-router-dom@6` installieren), Vue Router **Yes**, App Router **Yes**, `src/`-Verzeichnis **Yes**.

**3b. Nuxt-Nacharbeiten nach dem Generieren**

- `apps/travel-planner-nuxt/package.json`: `"type": "module"` ergänzen (sonst Warnung `NUXT_B5040`).
- `apps/travel-planner-nuxt/tsconfig.app.json`: `"rootDir": "."`, `"outDir": "out-tsc"`, `"tsBuildInfoFile": "out-tsc/tsconfig.app.tsbuildinfo"` (der Generator setzt `rootDir: "src"`, Nuxt 4 nutzt aber `app/` und `server/`).
- `apps/travel-planner-nuxt/nuxt.config.ts`: `typescript.typeCheck: false` – der Typecheck läuft über `nx typecheck`; mit `true` kollidiert der Dev-Server-Check mit den Projekt-Referenzen.
- `apps/travel-planner-nuxt/vitest.config.mts`: `passWithNoTests: true` im `test`-Block (Nuxt hat kein `src/`/`tests/`, Vitest bricht sonst ohne Testdateien ab).

**3c. Laufzeit-Pakete aus dem Root in die Apps verschieben**

`nx add` legt `react`, `react-dom`, `next`, `vue` und `vue-router` in die Root-`package.json`. Diese werden einmalig entfernt und mit der jeweils neuesten Version in die Apps installiert:

```bash
pnpm remove -w react react-dom next vue vue-router
pnpm add react@latest react-dom@latest react-router@latest --filter @travel-planner/travel-planner-react
pnpm add next@latest react@latest react-dom@latest --filter @travel-planner/travel-planner-next
pnpm add vue@latest vue-router@latest --filter @travel-planner/travel-planner-vue
pnpm add nuxt@latest vue@latest --filter @travel-planner/travel-planner-nuxt
```

- `nuxt` bleibt zusätzlich als Dev-Abhängigkeit im Root, weil das Plugin `@nx/nuxt` die Nuxt-Konfiguration von dort aus lädt. Bei Updates beide Einträge auf derselben Version halten.
- `vue-router` wird **nicht** in die Nuxt-App installiert – Nuxt bringt seine eigene Version mit.
- `react-router` ersetzt seit v7 das frühere `react-router-dom`. Vue Router 5 hat keine Breaking Changes gegenüber v4 und bringt zusätzlich dateibasiertes Routing (`vue-router/vite`) mit.

**4. TailwindCSS (je App)**

```bash
pnpm add -D tailwindcss @tailwindcss/vite --filter @travel-planner/travel-planner-react
pnpm add -D tailwindcss @tailwindcss/postcss postcss --filter @travel-planner/travel-planner-next
pnpm add -D tailwindcss @tailwindcss/vite --filter @travel-planner/travel-planner-vue
pnpm add -D tailwindcss @tailwindcss/vite --filter @travel-planner/travel-planner-nuxt
```

Gemeinsame Design-Tokens (`@theme`: Farben, Fonts, Abstände) und globale `@utility`-Klassen (Buttons, Chips, Tags, Formularfelder, Fehlerzustände inkl. Error-Farbpalette) in einer zentralen Tailwind-Konfiguration je App definieren — `style(workspace): add shared Tailwind design tokens and utility classes`

**5. Validierung & Formulare**

```bash
pnpm add zod react-hook-form @hookform/resolvers --filter @travel-planner/travel-planner-react
pnpm add zod react-hook-form @hookform/resolvers --filter @travel-planner/travel-planner-next
pnpm add zod @vuehookform/core --filter @travel-planner/travel-planner-vue
pnpm add zod @vuehookform/core --filter @travel-planner/travel-planner-nuxt
```

**5b. State-Management**

```bash
pnpm add @reduxjs/toolkit react-redux --filter @travel-planner/travel-planner-react
pnpm add pinia @pinia/colada --filter @travel-planner/travel-planner-vue   # Colada erst ab Vue Advanced genutzt
pnpm add pinia @pinia/nuxt --filter @travel-planner/travel-planner-nuxt
# Next.js: Redux nur bei konkretem Client-State-Bedarf
```

**5c. HTTP-Client (React, Vue)**

```bash
pnpm add axios --filter @travel-planner/travel-planner-react
pnpm add axios --filter @travel-planner/travel-planner-vue
```

Routing-Pakete sind bereits in Schritt 3c installiert. Next.js und Nuxt nutzen ihr eingebautes dateibasiertes Routing.

**6. Mock-Backend für Vue & React**

```bash
pnpm add -D json-server@0.17.4 json-server-auth@2.1.0 --filter @travel-planner/travel-planner-react
pnpm add -D json-server@0.17.4 json-server-auth@2.1.0 --filter @travel-planner/travel-planner-vue
```

Nur für travel-planner-vue und travel-planner-react als Dev-Dependency – Nuxt und Next.js nutzen stattdessen die gemeinsame echte Datenbank (siehe Punkt 6 und Phase 3).

**7. Datenbank & ORM für Nuxt und Next.js (gemeinsame DB)**

*Next.js – Prisma oder Drizzle (beide als gleichwertige Kursoption):*

```bash
# Prisma
pnpm add @prisma/client @prisma/adapter-neon @neondatabase/serverless --filter @travel-planner/travel-planner-next
pnpm add -D prisma --filter @travel-planner/travel-planner-next
pnpm --filter @travel-planner/travel-planner-next exec prisma init

# Drizzle
pnpm add drizzle-orm drizzle-zod @neondatabase/serverless pg --filter @travel-planner/travel-planner-next
pnpm add -D drizzle-kit @types/pg --filter @travel-planner/travel-planner-next   # pg/@types/pg für lokale Docker-Postgres
```

*Nuxt – Drizzle (festgelegt, damit die Schema-Objekte zu denen von Next.js passen):*

```bash
pnpm add drizzle-orm drizzle-zod @neondatabase/serverless pg --filter @travel-planner/travel-planner-nuxt
pnpm add -D drizzle-kit @types/pg --filter @travel-planner/travel-planner-nuxt

# Prisma (nur als Vergleich gepflegt, ausgeführt wird Drizzle)
pnpm add @prisma/client @prisma/adapter-neon --filter @travel-planner/travel-planner-nuxt
pnpm add -D prisma --filter @travel-planner/travel-planner-nuxt
```

**Prisma-Versionen:** `prisma` (CLI) und `@prisma/client` müssen dieselbe Hauptversion haben. Keine Vorabversionen (`-rc`, `-beta`) verwenden – bei Bedarf mit Versionsangabe installieren, z. B. `pnpm add -D prisma@^7 --filter @travel-planner/travel-planner-next`.

Beide Projekte zeigen auf dieselbe `DATABASE_URL` (Neon oder lokale Docker-Postgres); die Tabellendefinitionen werden pro Projekt dupliziert statt geteilt (siehe Phase 3, Nuxt-Sonderweg).

**7b. Alternative zu Neon: lokale PostgreSQL via Docker**

`apps/travel-planner-next/docker-compose.yaml` (Nuxt nutzt im Referenzprojekt dieselbe Datenbank über `DATABASE_URL`; der Nuxt-Workshop bekommt eine Kopie):

```yaml
name: travel-planner

services:
  db:
    image: postgres:17-alpine          # gleiche Hauptversion wie Neon (17)
    environment:
      POSTGRES_DB: travel_planner
      POSTGRES_USER: travel_planner
      POSTGRES_PASSWORD: travel_planner
    ports:
      - "127.0.0.1:5432:5432"          # nur lokal erreichbar
    volumes:
      - travel:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "travel_planner", "-d", "travel_planner"]
      interval: 3s
      timeout: 5s
      retries: 20

volumes:
  travel:
```

```bash
docker compose -f apps/travel-planner-next/docker-compose.yaml up -d --wait
```

Verbindungen stehen in `apps/travel-planner-next/.env` (Vorlage `.env.example`): `DATABASE_URL` für die App, `DIRECT_URL` für Migrationen (`drizzle-kit`, `prisma migrate`). Lokal sind beide gleich (`postgresql://travel_planner:travel_planner@localhost:5432/travel_planner`); bei Neon ist `DATABASE_URL` die gepoolte Verbindung (Host mit `-pooler`), `DIRECT_URL` die direkte. Ein Admin-Tool wie pgAdmin ist nicht vorgesehen – Drizzle Studio (`drizzle-kit studio`) und Prisma Studio (`prisma studio`) gehören ohnehin zum Kurs.

*Treiber (beide ORMs, Neon und lokal):* Ein Treiber reicht – der normale Postgres-Treiber `pg` (TCP) verbindet sich mit der lokalen Docker-Postgres und mit Neon (normale Verbindungsadresse mit `sslmode=require`). Der HTTP/WebSocket-Treiber von Neon (`@neondatabase/serverless`) wäre nur für Edge-Runtimes nötig; Server Components, Server Actions und Nuxt-Server-Routen laufen in Node.js. Korrektur vom 19.12.2026, vorher war eine Weiche zwischen beiden Treibern geplant. Für Prisma entsprechend `@prisma/adapter-pg` statt `@prisma/adapter-neon` (beim Einrichten von Prisma prüfen). Spaltennamen in der Datenbank sind snake_case (`user_id`), im Code camelCase – bei Drizzle über `casing: 'snake_case'` in Client und `drizzle.config.ts`.

*Cold-Start-Hinweis:* Neon fährt Compute nach einigen Minuten Inaktivität herunter – die erste Anfrage danach kann spürbar langsam sein. `connect_timeout`/`pool_timeout` im Connection-String hochsetzen, sonst wirkt die App im Live-Coding kaputt. Entfällt beim Docker-Pfad.

**8. ESLint-Erweiterung (Workspace)**

```bash
pnpm add -Dw eslint-plugin-perfectionist
```

Konfiguration in der Root-`eslint.config.mjs` (Sortierung von Imports und Exports), gilt für alle Apps.

## Projekte starten

Alle Befehle aus dem Workspace-Root. Projektnamen sind die Paketnamen (`@travel-planner/travel-planner-<app>`).

**Scripts der Root-`package.json`** (Aufruf mit `pnpm <script>`, Schema `<app>:<aufgabe>`; Entscheidung vom 19.12.2026):

| Aufgabe | React | Vue | Next.js | Nuxt |
| --- | --- | --- | --- | --- |
| Entwickeln (App + Mock-API bzw. DB) | `react:dev` | `vue:dev` | `next:dev` | `nuxt:dev` |
| Nur Mock-API | `react:api` | `vue:api` | – | – |
| Produktions-Build | `react:build` | `vue:build` | `next:build` | `nuxt:build` |
| Unit-Tests (Vitest) | `react:test` | `vue:test` | `next:test` | `nuxt:test` |
| ESLint | `react:lint` | `vue:lint` | `next:lint` | `nuxt:lint` |
| E2E-Tests (React/Vue: Cypress, Next.js/Nuxt: Playwright) | `react:e2e` | `vue:e2e` | `next:e2e` | `nuxt:e2e` |
| Screenshots für die README (Playwright) | – | – | `next:screenshots` | – |
| Datenbank starten / stoppen (Docker) | – | – | `next:db:up`<br>`next:db:down` | – |
| Migration erzeugen / ausführen | – | – | `next:db:generate`<br>`next:db:migrate` | `nuxt:db:migrate` (nur Workshop) |
| Seed (Reiseziele einspielen) | – | – | `next:db:seed` (Drizzle)<br>`next:prisma:seed` (Prisma) | `nuxt:db:seed` (Drizzle)<br>`nuxt:prisma:seed` (Prisma) |
| Drizzle Studio | – | – | `next:db:studio` | `nuxt:db:studio` |
| Prisma: Client erzeugen / Migrationen / Studio | – | – | `next:prisma:generate`<br>`next:prisma:migrate`<br>`next:prisma:studio` | `nuxt:prisma:generate`<br>`nuxt:prisma:migrate` (nur Workshop)<br>`nuxt:prisma:studio` |
| Storybook | `react:storybook` | – | – | – |
| Storybook-Tests (Play, a11y) | `react:storybook:test` | – | – | – |
| Chromatic | `react:chromatic` | – | – | – |
| Workshop-Export | `react:export:react-basics`<br>`react:export:react-advanced`<br>`react:export:storybook-react` | `vue:export:vue-basics`<br>`vue:export:vue-advanced` | `next:export` | `nuxt:export` |

Für alle Apps: `pnpm test`, `pnpm lint`, `pnpm export:check` (Marker aller Kurse prüfen). Optionen hängen einfach an, z. B. `pnpm react:export:storybook-react --stage main`.

**Direkt über Nx** (die Scripts rufen diese Targets auf):


| App | Dev-Server | Target | Port |
| --- | --- | --- | --- |
| React | `pnpm exec nx serve @travel-planner/travel-planner-react` | `serve` (Vite) | 4200 |
| Next.js | `pnpm exec nx dev @travel-planner/travel-planner-next` | `dev` (Next) | 3000 |
| Vue | `pnpm exec nx serve @travel-planner/travel-planner-vue` | `serve` (Vite) | 4200 |
| Nuxt | `pnpm exec nx serve @travel-planner/travel-planner-nuxt` | `serve` (Nuxt) | 4200 |

React, Vue und Nuxt nutzen alle Port 4200 und werden bewusst nicht parallel gestartet (vertikale Arbeitsweise, immer nur eine App in Arbeit) – deshalb keine festen Ports je App (Entscheidung vom 12.12.2026).

**Weitere Targets je App** (Beispiel React, für die anderen Apps den Projektnamen tauschen):

```bash
pnpm exec nx build @travel-planner/travel-planner-react       # Produktions-Build
pnpm exec nx test @travel-planner/travel-planner-react        # Vitest
pnpm exec nx lint @travel-planner/travel-planner-react        # ESLint
pnpm exec nx typecheck @travel-planner/travel-planner-react   # TypeScript
pnpm exec nx e2e @travel-planner/travel-planner-react-e2e     # Cypress
pnpm exec nx show project @travel-planner/travel-planner-react  # alle verfügbaren Targets
```

**Alle Apps auf einmal prüfen:**

```bash
pnpm exec nx run-many -t lint typecheck test build
```

**Mock-API (React, Vue)** – ab Phase 3:

| App | Nur API | App + API parallel | API-Port |
| --- | --- | --- | --- |
| React | `pnpm exec nx run @travel-planner/travel-planner-react:api` | `pnpm exec nx run @travel-planner/travel-planner-react:dev-all` | 3001 |
| Vue | `pnpm exec nx run @travel-planner/travel-planner-vue:api` | `pnpm exec nx run @travel-planner/travel-planner-vue:dev-all` | 3001 |

**Datenbank (Next.js, Nuxt)** – ab Phase 3:

```bash
pnpm next:db:up                      # lokale PostgreSQL starten (docker compose up -d --wait)
pnpm next:db:down                    # stoppen (Daten bleiben im Volume)
pnpm next:db:generate --name <name>  # Migration aus den Drizzle-Schemas erzeugen
pnpm next:db:migrate                 # Migrationen ausführen (über DIRECT_URL)
pnpm next:db:seed                    # Reiseziele einspielen (beliebig oft ausführbar)
pnpm next:db:studio                  # Drizzle Studio
```

Alternativ Neon: Verbindungen aus dem Neon-Dashboard in `apps/travel-planner-next/.env` eintragen (siehe `.env.example`). Nuxt bekommt entsprechende `nuxt:db:*`-Scripts, sobald die Kopien dort liegen.

## Phase 0 – Workspace neu aufsetzen (Green Field)

Ziel: Der Workspace wird in einem neuen Repository von Grund auf angelegt, **alle vier Apps werden generiert** und der Workspace lässt sich reproduzierbar installieren. Danach beginnt die Programmierung vertikal (React → Next.js → Vue → Nuxt).

- [x] Bisheriges Repository in `travel-planner-sandbox` umbenennen (GitHub und lokal inkl. `git remote set-url`) und als Testumgebung behalten
- [x] Nx-Workspace neu anlegen (Custom-Preset, ohne Nx Cloud, ohne Teilen von Nutzungsdaten – siehe Setup-Befehle, Schritt 1) ohne automatisches Git (`--skipGit`), danach Git initialisieren und als öffentliches GitHub-Repository `SoftwareDesign-Solution/travel-planner` veröffentlichen (siehe Setup-Befehle, Schritt 1b) — `chore(workspace): initialize nx workspace`
- [x] `CLAUDE.md` mit Konventionen, Workshop- und Aufgaben-Markern und Versions-Pins anlegen (siehe Commit-Konvention) — `docs(workspace): add Claude Code project instructions`
- [x] `.gitignore` um `.env` und `.env.*` (außer `.env.example`) ergänzen und eine leere `.env.example` anlegen — vor dem ersten Push — `chore(workspace): ignore local environment files`
- [x] `LICENSE` festlegen und anlegen (z. B. MIT oder eine restriktivere Lizenz, falls der Code nicht für fremde Schulungen genutzt werden soll) — `docs(workspace): add license`
- [x] Planungsdokumente ins Repo übernehmen: `docs/ROADMAP.md`, `docs/TEMPLATE.md` — `docs(workspace): add roadmap and code template`
- [x] Skills unter `.claude/skills/` anlegen (`workshop-bereitstellen`, `dependencies-aktualisieren`, `aufgabe-anlegen`) — `docs(workspace): add Claude Code skills`
- [x] `tsdoc.json` mit den Tags `@workshop`, `@workshop-begin`, `@workshop-end`, `@exercise-begin`, `@exercise-end`, `@exercise-starter`, `@solution-start`, `@solution-end` anlegen — `chore(workspace): register workshop TSDoc tags`
- [x] Alle vier Nx-Plugins installieren (`@nx/react`, `@nx/next`, `@nx/vue`, `@nx/nuxt` – siehe Setup-Befehle, Schritt 2) — `chore(workspace): add framework plugins`
- [x] Alle vier Apps generieren (siehe Setup-Befehle, Schritt 3) — `feat(workspace): scaffold four framework applications`
- [x] Nuxt-Nacharbeiten: `"type": "module"`, `tsconfig.app.json`, `typeCheck: false` (siehe Setup-Befehle, Schritt 3b) — `fix(nuxt): align tsconfig with Nuxt 4 app layout`
- [x] Nuxt: `passWithNoTests: true` in `vitest.config.mts` (siehe Setup-Befehle, Schritt 3b) — `fix(nuxt): allow test run without test files`
- [x] Laufzeit-Pakete aus dem Root in die Apps verschieben (siehe Setup-Befehle, Schritt 3c) — `chore(workspace): move runtime dependencies into apps`
- [x] Abhängigkeiten je App installieren (siehe Setup-Befehle, Schritte 4–7) — `chore(<projekt>): add application dependencies`
- [x] Prisma-CLI auf dieselbe Hauptversion wie `@prisma/client` bringen (Next.js, Nuxt: beide auf 7.10.1) — `fix(<projekt>): align prisma cli with client version`
- [x] Tailwind CSS 4 je App einbinden und Projektnamen als Platzhalter auf der Startseite anzeigen — `chore(<projekt>): configure Tailwind CSS and add start page placeholder`
- [x] `eslint-plugin-perfectionist` installieren und konfigurieren (siehe Setup-Befehle, Schritt 8) — `chore(workspace): add eslint-plugin-perfectionist`
- [x] E2E-Projekte reparieren: Beispiel-Kommando `cy.login` entfernt, Tests prüfen die Projekt-Überschrift, Cypress-Configs als ES-Module — `fix(workspace): fix e2e projects`
- [x] Cypress auf Windows ARM64 lauffähig machen: `@esbuild/win32-arm64` in exakt der esbuild-Version von Cypress als optionale Abhängigkeit, `ESBUILD_BINARY_PATH` in der lokalen `.env` (siehe `.env.example`, Pin in `CLAUDE.md`) — `fix(workspace): run Cypress on Windows ARM64`
- [x] Nx-, Node- und pnpm-Versionen in der README dokumentieren (Abschnitt „Voraussetzungen“; pnpm zusätzlich über `packageManager` festgelegt) — `docs(workspace): add workspace setup and usage guide`
- [x] Einheitliche Projektbezeichnungen prüfen; feste Dev-Ports sind nicht nötig, da React, Vue und Nuxt nicht parallel gestartet werden (Standardports bleiben: 4200 bzw. 3000 für Next.js)
- [x] Generierten Nx-Beispielcode aus allen vier Apps entfernen — `chore(workspace): remove generated application examples`
- [x] `.editorconfig`, Formatierung und gemeinsame ESLint-Regeln einrichten — `chore(workspace): align formatting and linting rules`
- [x] Basis-README mit Zweck, Status „im Aufbau“, Architektur und Startbefehlen anlegen; wird nach jedem abgeschlossenen Durchlauf (React, Next.js, Vue, Nuxt) ergänzt — `docs(workspace): add workspace setup and usage guide`

**Meilenstein:** Alle vier Apps starten im neuen Repository und zeigen jeweils eine reduzierte Startseite.

## Phase 1 – Abhängigkeiten und eigenständige Projektfundamente

Ziel: Framework-spezifische Pakete sind korrekt zugeordnet, jedes Projekt besitzt eine vollständige, später übertragbare Grundstruktur.

> **Ab hier pro Framework:** Die Phasen 1–15 werden je Durchlauf nur für das aktuelle Framework abgearbeitet (React → Next.js → Vue → Nuxt). Einträge, die andere Frameworks betreffen, gelten erst in deren Durchlauf.

**Abhängigkeiten**

- [x] `zod` in Vue, React und Nuxt installieren — `chore(workspace): add Zod to all travel planner applications` (Next.js: Zod bleibt Teil des DB-/Server-Actions-Stacks, siehe Next.js-Sonderweg unten)
- [x] `@vuehookform/core` in Vue und Nuxt installieren — `chore(vue): add Vue Hook Form dependencies`
- [x] `react-hook-form` in React und Next.js installieren — `chore(react): add React Hook Form dependencies`
- [x] `pinia` für Vue und `@pinia/nuxt` für Nuxt ergänzen — `chore(vue): add Pinia state management`
- [x] `@pinia/colada` in Vue installieren (Vue Advanced) — `chore(vue): add Pinia Colada data fetching`
- [x] `react-router` in React installieren — `chore(react): add React Router`
- [x] `vue-router` in Vue installieren — `chore(vue): add Vue Router`
- [x] Redux Toolkit und React Redux für React ergänzen — `chore(react): add Redux Toolkit state management`
- [x] `axios` in React und Vue installieren — `chore(<projekt>): add application dependencies`
- [ ] Redux nur bei konkretem Client-State-Bedarf in Next.js ergänzen — `chore(next): add Redux Toolkit for client state`
- [x] `json-server@0.17.4` und `json-server-auth@2.1.0` als Dev Dependencies in Vue und React installieren — `chore(<projekt>): add JSON Server development dependencies`

**Next.js-Sonderweg (abweichend von Vue/React/Nuxt):** Statt json-server bekommt `travel-planner-next` seinen echten DB-Stack: Neon (serverless Postgres) plus wahlweise Prisma (`@prisma/adapter-neon`) oder Drizzle (inkl. `drizzle-zod`), außerdem eine lokale PostgreSQL-Alternative über Docker Compose für Teilnehmer ohne Cloud-Zugang — `chore(next): add database and ORM dependencies`

**Nuxt-Sonderweg: echte Datenbank, geteilt mit Next.js** — travel-planner-nuxt schließt an dieselbe Neon-Postgres-Datenbank wie travel-planner-next an. ORM: Drizzle (wie Next.js) — die Tabellen-Definitionen existieren als eigene, duplizierte Dateien in beiden Projekten, kein gemeinsames Package — `chore(nuxt): add database and ORM dependencies`

**Eigenständige Projektstruktur**

- [ ] React-Struktur für `types`, `schemas`, `data`, `utils`, `services`, `hooks`, `features` anlegen — `chore(react): add self-contained project structure`
- [ ] Vue-Struktur für `types`, `schemas`, `data`, `utils`, `services`, `composables`, `features` anlegen — `chore(vue): add self-contained project structure`
- [ ] Next.js-Struktur nach Framework-Konvention anlegen (siehe unten) — `chore(next): add self-contained project structure`
- [x] Nuxt-Struktur nach Framework-Konvention anlegen (siehe unten; `app.vue` mit `<NuxtLayout>`/`<NuxtPage>`, Layouts `default.vue` und `auth.vue` als Gerüst, Seiten als Platzhalter, leere Ordner mit `.gitkeep`) — `chore(nuxt): add self-contained project structure`

**Struktur Next.js und Nuxt (Entscheidung vom 19.12.2026):** Kein `features`-Konzept wie in React und Vue – beide Apps halten sich an die Verzeichnisse ihres Frameworks; siehe „Projektstrukturen“ im Überblick.
- [ ] Next.js-Struktur für `types`, `schemas`, `data`, `utils`, `actions`, `services` anlegen — `chore(next): add self-contained project structure`
- [ ] Naming Convention für Service-Module einheitlich für alle vier Frameworks festlegen: Dateiname `<domain>.service.ts` (z. B. `destination.service.ts`, `wishlist.service.ts`, `auth.service.ts`, `trip.service.ts`), Export als einzelne benannte Funktionen (`getDestinations()`, `getDestinationBySlug(slug)`, `createDestination(input)` usw.) statt eines umschließenden Objekts. Gilt unabhängig von der Implementierung darunter (Axios gegen die Mock-API bei Vue/React, Drizzle-Zugriff bei Nuxt/Next.js) — `docs(workspace): define service module naming convention`
- [ ] Nx-Modulgrenzen so konfigurieren, dass kein Projekt ein anderes Frontend importiert — `chore(workspace): enforce application independence`
- [ ] Eigenständigkeit jedes Projekts in der Architektur-Dokumentation festhalten — `docs(workspace): document intentional project duplication`

**Meilenstein:** Jedes Projekt besitzt alle vorgesehenen Ablageorte und importiert keinen Anwendungscode aus einem anderen Projekt.

## Phase 2 – Fachliches Datenmodell je Projekt definieren

Ziel: Reiseziel, Wishlist-Eintrag, Benutzer und geplante Reise sind in jedem Projekt sauber getrennt. Die Modelle bleiben fachlich gleich, werden aber bewusst viermal gepflegt.

Die Modelle entstehen direkt als Zod-Schema; der TypeScript-Typ wird per `z.infer<typeof schema>` abgeleitet und nicht zusätzlich von Hand als eigenes Interface gepflegt. Die Punkte 1–3 unten legen also jeweils direkt das Zod-Schema an (inkl. abgeleitetem Typ); Punkt 4 ergänzt nur noch zusätzliche Schreib-/Update-Varianten, die vom vollständigen Entitäts-Schema abweichen (z. B. ohne `id`).

> **Stand je App:** ✓ erledigt · ◐ teilweise · ☐ offen. Den Haken `[x]` erst setzen, wenn alle vier Apps erledigt sind.

- [ ] `Destination`-Modell in allen vier Projekten definieren (`id`, `slug`, `title`, `description`, `country`, `season`, `tags`, `price` als Startpreis in Euro, `duration` in Tagen, optional `durationMax` bei Spannen, `imageUrl`, `details` mit `flightTime`, `language`, `monthlyRatings`, `priceDescription`, `costs`, `coordinates`, `highlights`, `similarDestinationIds`) (Nuxt: Schemas aus Next.js nach `shared/schemas/` (für `app/` und `server/`), `CardDestination` aus Vue nach `shared/types/`) — `feat(<projekt>): define destination schema` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] `User`-Modell für die Authentifizierung in allen vier Projekten definieren (`id`, `firstName`, `lastName`, `email`, `password`; zusätzlich `publicUserSchema` ohne Passwort) — `feat(<projekt>): define user schema` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] `Wishlist`-Modell **flach** definieren: ein Datensatz pro gemerktem Reiseziel als vollständige Kopie der Destination plus `userId` und optionalem `destinationId` (Verweis auf den Katalog, z. B. zur Duplikat-Erkennung) — `feat(<projekt>): define wishlist schema` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓

  ```ts
  const wishlistSchema = destinationSchema.extend({
    userId: z.number(),
    destinationId: z.number().optional(),
  })
  // { id, userId, destinationId?, title, description, country, season, tags, price, duration, imageUrl }
  ```

  Entscheidung vom 12.12.2026 (ersetzt `WishlistEntry`): Beim Hinzufügen wird die ausgewählte Destination komplett kopiert und bekommt eine eigene `id`; Änderungen an der Kopie betreffen den Katalog nicht. Eigene Einträge ohne Katalog-Bezug sind möglich (`destinationId` fehlt). json-server: normale Collection `/wishlist` mit CRUD je Eintrag, geschützt über `userId`. Postgres: eine Tabelle `wishlist` mit `user_id` (FK auf `users`) und optionalem `destination_id` (FK auf `destinations`, `ON DELETE SET NULL`).
- [ ] Zod-Schemas zu allen schreibbaren Modellen ergänzen — `feat(<projekt>): add write-specific validation schemas` (Login/Registrierung folgen in Phase 8) — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt ✓
- [ ] Seasons, Sortierfelder und Sortierrichtungen typisieren — `feat(<projekt>): add destination filter constants` — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt ✓
- [ ] Formatierungsfunktionen für Preis (`formatPrice`, z. B. „ab 749 €“) und Dauer (`formatDuration`, z. B. „5 Tage“, „7–10 Tage“) ergänzen (Nuxt: `app/utils/` (auto-importiert), Schema-Importe über `#shared/schemas/…`) — `feat(<projekt>): add travel data formatters` — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt ✓
- [ ] Identische Destination-Demodaten ablegen (React/Vue: `mock-api/data.json`; Next.js/Nuxt: Seed-Daten) (Nuxt: Kopie von `destinations.json` in `server/db/seed/`) — `feat(<projekt>): add destination fixture data` — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt ✓
- [ ] Checkliste `docs/checklists/domain-parity.md` zum manuellen Abgleich der vier Datenmodelle ergänzen (Dateipfad, Schema-Name, Abweichungsbegründung je Prüfkriterium) — `docs(models): add domain parity checklist` — Stand: React ☐ · Next.js ☐ · Vue ☐ · Nuxt ☐

| Prüfkriterium | Vue | React | Nuxt | Next.js |
| --- | --- | --- | --- | --- |
| `Destination.id`: `number`, Pflichtfeld | ☐ | ☐ | ☐ | ☐ |
| `Destination.title`: getrimmter Pflichttext | ☐ | ☐ | ☐ | ☐ |
| `Destination.tags`: `string[]` | ☐ | ☐ | ☐ | ☐ |
| Zod-Schema entspricht dem TypeScript-Typ | ☐ | ☐ | ☐ | ☐ |
| Demodaten bestehen die Schema-Validierung | ☐ | ☐ | ☐ | ☐ |

**Meilenstein:** Jedes Projekt besitzt ein vollständiges Fachmodell und kann ohne Workspace-Library kopiert werden.

## Phase 3 – Projekteigene Entwicklungs-APIs

Ziel: Jede Anwendung besitzt ein eigenes Entwicklungs-Backend mit denselben Daten und Authentifizierungsregeln, damit jedes spätere Schulungsprojekt vollständig bleibt.

**Vue, React (json-server Mock-API)**

- [ ] Ordner `mock-api` mit `data.json`, `routes.json`, `server.cjs` anlegen — `feat(<projekt>): scaffold local development API`
- [ ] `data.json` mit `users`, `destinations`, `wishlist` (optional `trips`) befüllen — `feat(<projekt>): add initial travel planner database`
- [ ] Öffentlichen Lesezugriff auf `/destinations` konfigurieren — `feat(<projekt>): expose public destination endpoints`
- [ ] Schreibenden Zugriff auf Wishlist und Trips schützen — `feat(<projekt>): protect personal data endpoints`
- [ ] Benutzerbezogene Wishlist-Daten sicherstellen — `feat(<projekt>): scope wishlist entries to authenticated users`
- [ ] Nx-Targets `api` und `dev-all` im `nx`-Block der App-`package.json` ergänzen (React und Vue: API-Port 3001) — `chore(<projekt>): add mock API and combined dev targets`

  ```json
  {
    "name": "@travel-planner/travel-planner-vue",
    "nx": {
      "targets": {
        "api": {
          "continuous": true,
          "readyWhen": { "port": 3001 },
          "executor": "nx:run-commands",
          "options": {
            "command": "json-server-auth mock-api/data.json --routes mock-api/routes.json --port 3001",
            "cwd": "apps/travel-planner-vue"
          }
        },
        "dev-all": {
          "continuous": true,
          "readyWhen": { "url": "http://localhost:4200" },
          "executor": "nx:run-commands",
          "options": {
            "commands": [
              "pnpm exec nx run @travel-planner/travel-planner-vue:serve",
              "pnpm exec nx run @travel-planner/travel-planner-vue:api"
            ],
            "parallel": true
          }
        }
      }
    }
  }
  ```

  - `dev-all` statt `dev`, weil das Vite-Plugin bereits ein Target `dev` erzeugt. Bindestrich statt Doppelpunkt: Nx liest `projekt:ziel:konfiguration`, ein Befehl `nx run app:dev:all` wird z. B. im Cypress-Webserver als Ziel `dev` mit Konfiguration `all` erkannt.
  - `continuous: true` und `readyWhen`: Nx lässt die Targets dauerhaft laufen und erkennt, wann sie bereit sind (wichtig, wenn E2E-Tests sie als Abhängigkeit starten). Für einen E2E-Lauf ohne laufenden Dev-Server zusätzlich `preview-all` analog mit `preview` (Port 4300).
  - Kein `--watch` bei `json-server-auth`: Bei schnell aufeinanderfolgenden Schreibzugriffen (E2E-Tests) liest json-server mit `--watch` teils einen älteren Stand von `data.json` ein und verliert z. B. gerade registrierte Benutzer. Gespeichert wird trotzdem; nach Änderungen von Hand an `data.json` die API neu starten.
  - Targets im `nx`-Block der App-`package.json`, keine eigene `project.json`.
  - Beim Export werden daraus normale Scripts in der `package.json` des Workshop-Projekts (z. B. `dev`, `api`).
- [ ] Unterschiedliche Standardports für den parallelen Workspace-Betrieb festlegen — `chore(<projekt>): configure local development ports`
- [ ] Beispielanfragen dokumentieren — `docs(<projekt>): document development API endpoints`
- [ ] Root-Skripte zum Starten der einzelnen Apps inkl. Mock-API/DB ergänzen — `chore(workspace): add development scripts for all applications` (aus Phase 0 verschoben, sobald Mock-API bzw. DB existieren)
- [ ] Gemeinsamen Parallelstart über Nx ergänzen — `chore(workspace): add command to run all development services` (aus Phase 0 verschoben)

**Next.js-Sonderweg: echte Datenbank statt Mock-API** (Entscheidung vom 18.09.2026 — Next.js behält seinen ursprünglich geplanten DB-Stack, um die Kurstiefe zu Datenmodellierung und Migrationen abzudecken)

- [x] Neon-Projekt (serverless Postgres) anlegen, plus Docker-Compose-Alternative für lokales Postgres — `chore(next): configure database connection options`
- [x] Schema für `users`, `destinations`, `wishlist`, optional `trips` mit Prisma **und** Drizzle definieren und erste Migration erzeugen (Drizzle: `src/db/drizzle/schemas/`, Migrationen in `src/db/drizzle/migrations/`, Client `src/db/drizzle/client.ts`; Prisma: `src/db/prisma/schema.prisma`, `src/db/prisma/migrations/`) — `feat(next): define database schema and initial migration`
- [x] Destinationen als Seed-Daten (Äquivalent zu `data.json`) einspielen (Daten: `src/db/seed/destinations.json`; Drizzle: `src/db/drizzle/seed.ts`, Prisma: `src/db/prisma/seed.ts`) — `feat(next): seed initial travel planner database`
- [x] Datenzugriffsschicht für Server Components/Server Actions aufbauen (bei Drizzle inkl. `drizzle-zod` für generierte Zod-Schemas; `src/services/` mit `destination.service.ts`, `wishlist.service.ts`, `auth.service.ts`, Drizzle aktiv, Prisma je Funktion auskommentiert) — `feat(next): add database access layer`
- [ ] Verbindungs- und Migrationsbefehle dokumentieren — `docs(next): document database setup and migrations`
- [ ] Identische Beispieldaten und Zugriffsregeln über alle vier Projekte hinweg mit einer manuellen Paritätsprüfung abgleichen — `docs(api): add mock API parity checklist`

**Nuxt-Sonderweg: echte Datenbank, geteilt mit Next.js** (Entscheidung vom 18.09.2026) — travel-planner-nuxt und travel-planner-next nutzen dieselbe Neon-Postgres-Datenbank; die Drizzle-Schema-Objekte existieren dennoch als eigene, duplizierte Dateien in beiden Projekten (keine gemeinsame Library).

- [x] Nuxt an dieselbe Neon-Datenbankverbindung wie travel-planner-next anschließen (gleiche Connection-URL, eigene Umgebungsvariable; umgesetzt: `NUXT_DATABASE_URL` → `runtimeConfig.databaseUrl`, `.env.example` mit Docker- und Neon-Variante) — `chore(nuxt): configure shared database connection`
- [x] Drizzle- und Prisma-Dateien aus travel-planner-next nach travel-planner-nuxt kopieren (Prisma-Client unter `server/db/prisma/client.ts`, Seeds mit relativem Import statt `#shared`; Tabellen nach `server/db/drizzle/schemas/`, Migrationen nach `server/db/drizzle/migrations/`, `src/db/prisma/` vollständig nach `server/db/prisma/`, Seed nach `server/db/seed/`); dupliziert statt importiert — `feat(nuxt): define database schema matching shared tables`
- [ ] Regel: Ändert sich das Schema in travel-planner-next, werden Schema, Migrationen und Seed (Drizzle und Prisma) nach travel-planner-nuxt nachkopiert – im selben Commit oder direkt danach; Abweichungen fallen in der Paritätsprüfung auf
- [x] Datenzugriffsschicht für Nuxt-Server-Routen (`server/api`) mit Drizzle aufbauen (Drizzle-Client als `server/utils/db.ts`, Services in `server/services/` mit ausdrücklichen Importen, Prisma-Varianten auskommentiert); die `useFetch`/`useAsyncData`-Aufrufe aus Phase 5 ändern sich dadurch nicht, sie lesen weiterhin von Nuxts eigener Server-Route — `feat(nuxt): add database access layer`
- [x] Migrationshoheit festlegen — Annahme: travel-planner-next besitzt die Migrationen (passend zu seinem Kursziel „Datenmodellierung und Migrationen“), travel-planner-nuxt bildet die Tabellen nur ab und führt keine eigenen Migrationen aus — **bestätigt am 20.09.2026**. **Ergänzung vom 19.12.2026:** Nuxt erhält eine Kopie der Migrationen und Seeds (Drizzle und Prisma), weil beide Workshops beide ORMs erklären und die Teilnehmer wählen. Im Referenz-Workspace migriert und befüllt weiterhin nur travel-planner-next die gemeinsame Datenbank; im Nuxt-Workshop (eigene Datenbank je Termin) führt die Nuxt-App die kopierten Migrationen und den Seed selbst aus (`nuxt:db:migrate`/`nuxt:db:seed` bzw. `nuxt:prisma:migrate`/`nuxt:prisma:seed`).
- [ ] Verbindungs- und Schema-Abgleich zwischen beiden Projekten dokumentieren — `docs(nuxt): document shared database setup`

**Meilenstein:** Registrierung, Login, Destination-Abruf und geschützte Wishlist funktionieren in jedem Projekt mit seinem eigenen Backend (json-server bei Vue/React, gemeinsame echte DB bei Nuxt und Next.js).

## Phase 4 – Designsystem und gemeinsames Zielbild

Ziel: Die Apps sehen identisch aus, ohne eine frameworksübergreifende UI-Komponentenbibliothek einzuführen.

- [x] Tailwind CSS 4 in allen vier Apps konfigurieren — `chore(<projekt>): configure Tailwind CSS` (in Phase 0 erledigt)
- [ ] Gemeinsame Design-Tokens (`@theme`) und Utility-Klassen (`@utility`) je App definieren (siehe Setup-Befehle, Schritt 4) (Nuxt: `app/assets/css/styles.css` aus Vue, mit `--spacing-destination` wie Next.js) — `style(<projekt>): add Tailwind design tokens and utility classes` (aus Phase 0 verschoben) — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [x] (React) Storybook einbinden, sobald die ersten Komponenten existieren: `pnpm exec nx add @nx/storybook` und `pnpm exec nx g @nx/storybook:configuration travel-planner-react` (Vite), Tailwind-Styles in `.storybook/preview` laden — `chore(react): add Storybook`
- [x] (React) Stories für die zentralen Komponenten anlegen (u. a. `DestinationCard`, `DestinationFilter`, Header, Formularfelder, Lade-/Fehler-/Leerzustände) — `docs(react): add component stories`

**Storybook (Entscheidung vom 11.12.2026):** Der Storybook-Workshop nutzt den Travel Planner im **Advanced-Stand** und wird zunächst nur mit React angeboten → Storybook vorerst nur in `travel-planner-react`. Eine Vue-Variante ist möglich und wird im Vue-Durchlauf entschieden (gleiche Einbindung über `@nx/storybook` mit Vite). In allen anderen Workshop-Exporten werden `.storybook/` und `*.stories.*` automatisch entfernt.

- [ ] Globale Basisstile angleichen (Nuxt: `lang="de"` in `nuxt.config.ts`, Titel-Vorlage per `useHead` in `app.vue`) — `style(<projekt>): add global application styles` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Responsive Seitenstruktur in `docs/design/responsive-layout.md` referenzieren (Breakpoints, max. Inhaltsbreite, Grid, Verhalten von Header/Filter/Karten; Referenz-Screenshots unter `docs/design/reference/`) — `docs(design): add responsive layout specification`
- [ ] App-Header und Hauptnavigation umsetzen (Nuxt: `app/components/AppHeader.vue` mit `NuxtLink` (`custom` für den aktiven Eintrag) im Layout `default.vue`; beide Konto-Zustände bis Phase 8 nebeneinander) — `feat(<projekt>): add application shell` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Lade-, Fehler- und Leerzustände visuell umsetzen (Komponenten `LoadingState`, `ErrorState` mit `onRetry`, `EmptyState` mit optionaler Aktion) (Nuxt: aus Vue kopiert, in `LoadingState` `className` zu `class` korrigiert) — `style(<projekt>): add state presentation patterns` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Barrierefreie Fokuszustände und Tastaturbedienung prüfen (Utility `focus-ring`, Sprunglink „Zum Inhalt springen“, Prüfung mit `@storybook/addon-a11y`; gilt für jede neue Komponente weiter) (Nuxt: `focus-ring` und Sprunglink „Zum Inhalt springen“ im Layout `default.vue`) — `fix(<projekt>): improve keyboard accessibility` — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt ✓

**Meilenstein:** Vier leere Anwendungshüllen sind visuell identisch und responsiv.

## Phase 5 – Destination-Liste als erster vertikaler Funktionsschnitt

Ziel: Alle Frameworks zeigen dieselben Reisezieldaten, verwenden aber ihre jeweils passende Datenladetechnik.

- [ ] Gemeinsame `apiClient`-Instanz je App (fixe Basis-URL zum Mock-Server, zentrales Fehlerformat) definieren, damit Feature-Services wie der Destination-Service die Adresse nicht selbst pflegen müssen (React: `src/services/api-client.ts` mit `ApiError`/`toApiError`, Basis-URL über `VITE_API_URL`, Standard `http://localhost:3001`) (Nuxt: entfällt – `useFetch`/`$fetch` rufen die eigenen Server-Routen über relative Pfade auf, Fehler kommen als `FetchError`) — `feat(<projekt>): add shared api client` — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt –
- [ ] Endpunktkonstanten bzw. Query-Keys ergänzen (React: `src/services/endpoints.ts` mit `API_ENDPOINTS`) (Nuxt: entfällt – die Pfade ergeben sich aus den Dateinamen unter `server/api/`, Nuxt kennt sie typisiert) — `feat(<projekt>): add API endpoint constants` — Stand: React ✓ · Next.js ☐ · Vue ✓ · Nuxt –

**Vue**

- [x] Destination-Service mit Axios — `feat(vue): add destination API service`
- [x] `DestinationCard` — `feat(vue): add destination card component`
- [x] Destinations-Seite anbinden — `feat(vue): display destinations from API`
- [x] (Vue Advanced) Destinations- und Wishlist-Abruf zusätzlich über Pinia Colada `useQuery` kapseln — `feat(vue): add Pinia Colada queries for destinations and wishlist`
- [x] (Vue Advanced) `DestinationList` mit Lade-, Fehler-, Leerzustand (`src/features/destinations/components/DestinationList.vue`, inzwischen `src/components/DestinationList.vue`, `@workshop vue-advanced`; generische Komponente, Scoped Slot `actions`, Slot `empty-action`, Event `retry`, `getLink`; Basics-Stand in `DestinationsPage` auskommentiert) — `feat(vue): add destination list`

**React**

- [x] Destination-Service (`src/features/destinations/services/destination.service.ts` mit `getDestinations`, `getDestinationById`) — `feat(react): add destination API service`
- [x] `DestinationCard` (`src/components/DestinationCard.tsx`, für Katalog und Wishlist, Aktionen über `actions`; mit Stories) — `feat(react): add destination card component`
- [x] Destinations-Seite anbinden (`src/features/destinations/pages/DestinationsPage.tsx`, Laden per `useEffect` mit Lade-, Fehler- und Leerzustand; bis Phase 7 direkt in `App`) — `feat(react): display destinations from API`
- [x] (React Advanced) `DestinationList` mit Lade-, Fehler-, Leerzustand (`src/features/destinations/components/DestinationList.tsx`, inzwischen `src/components/DestinationList.tsx`, `@workshop react-advanced`; Basics-Stand in `DestinationsPage` auskommentiert) — `feat(react): add destination list`
- [x] (React Advanced) Redux Toolkit: Store mit typisierten Hooks (`src/app/store.ts`), `destinations.slice.ts` mit `fetchDestinations` (`createAsyncThunk`) und Selektoren, `Provider` in `main.tsx`; Basics-Stand in `DestinationsPage` auskommentiert — `feat(react): load destinations with Redux Toolkit`

**Nuxt**

- [x] Runtime-Konfiguration für API-Basis-URL (entfällt: Nuxt ruft die eigenen Server-Routen über relative Pfade wie `/api/destinations` auf; `runtimeConfig` enthält nur `databaseUrl` aus Phase 3) — `chore(nuxt): configure development API URL`
- [x] Destination-Daten mit `useFetch`/`useAsyncData` laden (Server-Route `server/api/destinations/index.get.ts` über `getDestinations()`, Seite `(main)/destinations/index.vue` mit `useFetch`, Lade-, Fehler- und Leerzustand, „Erneut versuchen“ per `refresh()`) — `feat(nuxt): load destinations with Nuxt data fetching`
- [x] `DestinationCard` und Listenansicht (`app/components/DestinationCard.vue` aus Vue mit `NuxtLink` und Prop `eager`; Raster direkt in der Seite) — `feat(nuxt): add destination overview`
- [ ] SSR-Verhalten und Hydration prüfen — bei Korrekturen: `fix(nuxt): correct destination hydration behavior`

**Next.js**

- [x] Server-seitigen Destination-Service implementieren (fragt jetzt die eigene DB statt einer Mock-API ab; umgesetzt mit der Datenzugriffsschicht in Phase 3: `src/services/destination.service.ts`) — `feat(next): add server-side destination service`
- [x] Reisezieldaten in einer Server Component laden (`app/(main)/destinations/(overview)/page.tsx` liest über `getDestinations()`, `dynamic = 'force-dynamic'`) — `feat(next): render destination overview on server`
- [x] `DestinationCard` und Listenansicht (Karte mit `next/image` und `next/link`; Raster direkt in `(overview)/page.tsx`, eine schlanke `DestinationList` erst mit der Wishlist in Phase 9) — `feat(next): add destination overview components`
- [x] Fehler- und Ladegrenzen ergänzen (`loading.tsx` und `error.tsx` in `app/(main)/destinations/(overview)/`; Detailseite mit `<Suspense>` folgt in Phase 7) — `feat(next): add destination loading and error states`

**Meilenstein:** Alle vier Apps zeigen dieselben Destinationen im gleichen Layout.

## Phase 6 – Filter, Suche und Sortierung je Projekt

Ziel: Jedes Projekt besitzt eine eigene Filteroberfläche, wiederverwendbar zwischen Destination- und Wishlist-Seite. Verhalten und Gestaltung bleiben fachlich identisch.

- [ ] Fachlich identisches Filtermodell definieren (Suchtext, Saison, Tags, Sortierfeld, Sortierrichtung) (React: `destinationFilterSchema`, `DestinationFilter` und `DEFAULT_DESTINATION_FILTER` in `src/schemas/destination-filter.schema.ts`) (Nuxt: `shared/schemas/destination-filter.schema.ts` aus Phase 2) — `feat(<projekt>): define destination filter model` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Pure Filter- und Sortierfunktionen implementieren (React: `src/utils/filter-destinations.ts` mit `filterDestinations`, `sortDestinations`, `collectTags`; Tags UND-verknüpft; mit Tests) (Nuxt: `app/utils/filter-destinations.ts` aus Next.js mit Tests) — `feat(<projekt>): add destination filtering utilities` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Suchfeld (Titel, Land, Beschreibung) — `feat(<projekt>): add destination text search` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Saisonfilter — `feat(<projekt>): add destination season filter` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Tag-Filter — `feat(<projekt>): add destination tag filter` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Sortierung nach Name und Preis — `feat(<projekt>): add destination sorting` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Umschaltung der Sortierrichtung — `feat(<projekt>): add sort direction control` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Filter-zurücksetzen-Funktion (Nuxt: `router.replace({ query: {} })`) — `feat(<projekt>): add filter reset action` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Filter als wiederverwendbare Framework-Komponente auslagern (React: `src/components/DestinationFilters.tsx`, kontrolliert über `filter`/`onFilterChange`, Überschrift über `heading`; Vue: `src/components/DestinationFilters.vue`, `v-model` über `defineModel`, Überschrift über Slot `heading`) (Nuxt: `app/components/DestinationFilters.vue` unverändert aus Vue, nur Importe über `#shared`) — `refactor(<projekt>): extract reusable destination filters` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Filterzustand optional mit URL-Parametern synchronisieren (Next.js ✓: Filter in `searchParams`, Filtern auf dem Server; `utils/destination-filter-params.ts` und `components/UrlDestinationFilters.tsx` um die unveränderte `DestinationFilters` aus React. Nuxt ✓: Filter in `route.query`, beschreibbares `computed` mit `router.replace` für `v-model`, gefiltert mit `filterDestinations` ohne neue Anfrage; `app/utils/destination-filter-params.ts` mit `null`-Werten aus Vue Router) — Nuxt: `feat(nuxt): synchronize filters with route query`; Next.js: `feat(next): synchronize filters with search params`

**Meilenstein:** Destination- und spätere Wishlist-Ansicht können dieselbe Filterlogik nutzen.

## Phase 7 – Routing und Destination-Detailseite

Ziel: Jede Destination besitzt eine direkt aufrufbare Detailseite.

- [ ] Identische Slug-Regeln definieren und Demodaten erweitern (React: `SLUG_PATTERN` mit Regeln im Destination-Schema, `getDestinationBySlug` im Service; Demodaten hatten die Slugs bereits) (Nuxt: `SLUG_PATTERN` im Schema aus Phase 2, `getDestinationBySlug` im Service aus Phase 3) — `feat(<projekt>): add destination slugs` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [x] Vue Router: Detailroute (`createRouter`/`createWebHistory` in `src/app/router.ts`, `MainLayout` als Layout-Route mit `<RouterView />`; `DestinationDetailPage` unter `/destinations/:slug` mit `useDestinationBySlugQuery`; `RouterLink` im Header und auf den Karten) — `feat(vue): add destination detail route`
- [x] React Router: Detailroute (Data Mode mit `createBrowserRouter`/`RouterProvider` in `src/app/router.tsx`; Declarative Mode mit `<BrowserRouter>`/`<Routes>` als Alternative in `App.tsx`; `DestinationDetailPage` unter `/destinations/:slug`, `NavLink` im Header) — `feat(react): add destination detail route`
- [x] (React Advanced) Barrel-Datei `features/<feature>/index.ts` exportiert Routen statt Seiten, Seiten per `lazy` laden (Code-Splitting); löst den Import-Kreis Barrel → Seite → Store, danach den direkten Slice-Import in `src/app/store.ts` prüfen (React: `features/destinations/routes.tsx` mit `lazy`, `HydrateFallback` im Router; Declarative Mode in `App.tsx` mit `React.lazy`/`Suspense`; `store.ts` importiert wieder über die Barrel-Datei) — `refactor(react): lazy-load feature routes`
- [x] Nuxt-Dateiroute `destinations/[slug].vue` (`useFetch` mit Funktion als Adresse, lädt bei neuem Slug neu; Server-Route `[slug].get.ts`; `/` leitet per `definePageMeta({ redirect })` auf `/destinations`) — `feat(nuxt): add destination detail page`
- [x] Dynamische Next.js-Route `destinations/[slug]` (Gegenstück zur Übersicht: Laden und Fehler ausdrücklich mit `<Suspense>` und `SectionErrorBoundary` statt `loading.tsx`/`error.tsx`; Inhalt in `_components/DestinationDetail.tsx` mit `notFound()` und `not-found.tsx`; „Ähnliche Ziele“ mit eigenem `<Suspense>`) — `feat(next): add destination detail page`
- [ ] Nicht-gefundene Destinationen behandeln (React: `NotFoundState` bei 404 auf der Detailseite, Catch-all-Route `*` mit `NotFoundPage`; Vue: `NotFoundState.vue` bei `ApiError` mit Status 404, Catch-all-Route `:pathMatch(.*)*` mit `app/pages/NotFoundPage.vue`; Next.js: `notFound()` mit `not-found.tsx` der Detailseite, `app/not-found.tsx` mit `AppHeader` für unbekannte Adressen) (Nuxt: Server-Route antwortet mit 404, Detailseite zeigt `NotFoundState` und setzt per `setResponseStatus` den Status 404; unbekannte Adressen über `app/error.vue` mit `<NuxtLayout>`) — `feat(<projekt>): add destination not-found state` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Detailseite an das Mockup angleichen (Badge und Tags über dem Titel, Faktenleiste Saison/Dauer/Flugzeit/Sprache, Balkendiagramm „Beste Reisezeit“ aus `monthlyRatings`, Highlights im Format 4:3, „Ähnliche Ziele“ aus `similarDestinationIds`, rechte Spalte mit Richtwert, Kostenliste und „Zur Wishlist“, Karte mit Koordinaten; ohne automatisches Merken nach dem Login, wie entschieden. React: `MonthlyRatingChart`, `SimilarDestinations`, `formatCoordinates`, Hook `useWishlistAction` im Wishlist-Feature; Karte als Platzhalter. Vue: `MonthlyRatingChart.vue`, `SimilarDestinations.vue` aus dem Katalog-Cache; „Zur Wishlist“ bis Phase 9 als Platzhalter) (Nuxt: Template aus Vue, `MonthlyRatingChart` und `SimilarDestinations` in `app/components/`; ähnliche Ziele über eigene Route `server/api/destinations/[slug]/similar.get.ts` mit `lazy: true`) — `feat(<projekt>): align destination detail page with mockup` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [x] Seitentitel/SEO-Metadaten in Nuxt (`useSeoMeta` mit Titel „Kyoto, Japan“ und Beschreibung, Vorlage „… · Travel Planner“ aus `app.vue`) — `feat(nuxt): add destination SEO metadata`
- [x] `generateMetadata` in Next.js (Titel und Beschreibung aus dem Reiseziel, `cache` gegen doppeltes Laden) — `feat(next): add destination metadata generation`

**Meilenstein:** Jede App bietet dieselben Übersicht- und Detailseiten.

## Phase 8 – Registrierung, Login und Sitzung

Ziel: Benutzer können sich anmelden; Token und Benutzerinformationen werden kontrolliert verwaltet.

- [ ] Login- und Registrierungsschemas je Projekt (React: `src/schemas/auth.schema.ts` mit `loginSchema`, `registerSchema` auf Basis des User-Schemas) (Nuxt: `shared/schemas/auth.schema.ts`, ohne `remember` – die Sitzungsdauer regelt nuxt-auth-utils) — `feat(<projekt>): add authentication schemas` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Auth-API-Vertrag und Token-Modell je Projekt (React: `authResponseSchema` und `AuthSession` mit `expiresAt` in `auth.schema.ts`, `features/auth/services/auth.service.ts` mit `login`/`register`, `utils/jwt.ts`, deutsche Fehlertexte von json-server-auth im `apiClient`; Next.js: kein Token, sondern Sitzung im verschlüsselten Cookie – `SessionPayload` und AES-256-GCM in `lib/session-crypto.ts`, `createSession`/`getSession`/`getCurrentUser`/`requireUser`/`deleteSession` in `lib/session.ts`, Datenzugriff in `services/auth.service.ts`, `SESSION_SECRET` in `.env.example`) (Nuxt: nuxt-auth-utils mit `setUserSession`/`requireUserSession`/`clearUserSession`, Routen `server/api/auth/register.post.ts`, `login.post.ts`, `logout.post.ts`, `me.get.ts`, Validierung über `readValidatedForm` (422 mit `fieldErrors`), Passwörter mit `hashPassword`/`verifyPassword` des Moduls, Typ `User` in `shared/types/auth.d.ts`; Konten unabhängig von Next.js (Entscheidung vom 22.12.2026: nur Reiseziele und Wishlist-Daten sind gemeinsam)) — `feat(<projekt>): define authentication contract` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Layout-Routing aufsplitten: `MainLayout` (Header + Content, für bestehende Seiten) und `AuthLayout` (nur Content, für Login/Registrierung) einführen (React: `src/features/auth/layouts/AuthLayout.tsx` zweispaltig mit Foto als pfadlose Layout-Route in `authRoutes`, Foto und Claim je Pfad aus `auth-screens.ts`; Router mit pfadloser `MainLayout`-Route, Auth-Routen daneben; `FormError` in `src/components`. Vue: `features/auth/layouts/AuthLayout.vue` mit `<RouterView />`, `authRoutes` in `features/auth/routes.ts`, Login/Registrierung vorerst als Platzhalterseiten; `FormError.vue`; Next.js: Route Groups `(main)` mit `AppHeader` und `(auth)` ohne Header, Foto und Claim je Pfad über die Client-Komponente `(auth)/_components/AuthHeroPanel.tsx` mit `usePathname`, `FormError` in `src/components`) (Nuxt: `app/layouts/auth.vue` zweispaltig mit Foto aus `app/utils/auth-screens.ts`, Seiten per `definePageMeta({ layout: 'auth' })`; `default.vue` mit Header aus Phase 4) — `feat(<projekt>): add auth layout without header` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Login-Seite in allen Apps (React: `features/auth/pages/LoginPage.tsx` mit react-hook-form; Advanced über `loginUser`, Basics-Variante mit direktem Service-Aufruf auskommentiert; Felder `InputField`, `PasswordField`, `Checkbox` in `src/components`. Vue: `features/auth/pages/LoginPage.vue` mit Vue Hook Form (`@vuehookform/core`), Felder als Komponenten mit `inheritAttrs: false`, Basics über den Auth-Service; `loginSchema.parse` im Submit, weil Vue Hook Form die Rohwerte weitergibt; Next.js: `(auth)/login/page.tsx` mit `LoginForm` (`useActionState`) und Server Action `login` in `actions/auth.actions.ts`, Passwort-Prüfung mit `scrypt` in `lib/password.ts`, sicheres Umleitungsziel in `lib/redirect.ts`) (Nuxt: `(auth)/login.vue` mit Vue Hook Form wie Vue, `$fetch` an `POST /api/auth/login`, danach `useUserSession().fetch()` und `navigateTo` zum `?redirect=`-Ziel (`app/utils/redirect.ts`); ohne „Angemeldet bleiben“; Formularfelder aus Vue in `app/components/`) — `feat(vue|react|nuxt|next): add login page` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Registrierung in allen Apps (React: `features/auth/pages/RegisterPage.tsx` mit react-hook-form und Passwortstärke aus `utils/password-strength.ts`; Advanced über `registerUser`, Basics-Variante auskommentiert. Vue: `RegisterPage.vue` mit Vue Hook Form, Passwortstärke über `watch('password')`, Basics über den Auth-Service. Next.js: `(auth)/register/page.tsx` mit `RegisterForm` (`useActionState`, Passwortstärke über `useState`), Server Action `register` in `actions/auth.actions.ts` mit `hashPassword` und `createUser`, danach direkt angemeldet) (Nuxt: `(auth)/register.vue` mit Vue Hook Form, Passwortstärke über `watch('password')`, `$fetch` an `POST /api/auth/register`, Fehler vom Server über `toServerErrorMessage`) — `feat(vue|react|nuxt|next): add registration page` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [x] Auth-State in Vue mit Pinia — `feat(vue): add Pinia authentication store`
- [x] (Vue Advanced) Login und Registrierung zusätzlich über Pinia Colada `useMutation` kapseln — `feat(vue): add Pinia Colada auth mutations`
- [x] Auth-State in React mit Redux Toolkit (`features/auth/store/auth.slice.ts` mit `loginUser`, `registerUser`, `logoutUser` und Selektoren; Sitzung in `utils/auth-storage.ts` je nach „Angemeldet bleiben“ im `localStorage` oder `sessionStorage`; Token per Request-Interceptor im `apiClient`) — `feat(react): add Redux authentication slice`
- [x] (React Advanced) Slices per `combineSlices` und `.inject()` registrieren, damit `src/app/store.ts` die Features nicht mehr importiert (Abhängigkeit umgedreht, kein Import-Kreis) (React: `rootReducer = combineSlices().withLazyLoadedSlices<LazyLoadedSlices>()` in `store.ts`, Slices mit `selectors` und `.injectInto(rootReducer)`, Typen per Module Augmentation) — `refactor(react): inject feature slices into store`
- [x] Nuxt-Authentifizierung SSR-sicher über Composable/Middleware (`useUserSession` von nuxt-auth-utils kennt die Sitzung schon beim Server-Rendern, Header und Middleware nutzen denselben Zustand; Server-Routen prüfen selbst mit `requireUserSession`) — `feat(nuxt): add SSR-safe authentication state`
- [ ] Abmelden und Benutzermenü (React: `features/auth/components/UserMenu.tsx` mit Avatar-Initialen, Wishlist-Link und Abmelden; Header wechselt über `selectIsAuthenticated`; Next.js: `AppHeader` als async Server Component mit `getCurrentUser`, Client-Komponente `components/UserMenu.tsx`, Abmelden als Formular mit Server Action `logout` (keine eigene `/logout`-Route nötig)) (Nuxt: `AppHeader` mit `useUserSession` (`loggedIn`, `user`), `app/components/UserMenu.vue` aus Vue, Abmelden mit `navigateTo` und danach `clear()`) — `feat(<projekt>): add user menu and logout` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Geschützte Routen implementieren (React: `features/auth/components/ProtectedRoutes.tsx` als pfadlose Layout-Route, Umleitung auf `/login` mit `state.from` und Rückkehr nach Login/Registrierung; erste geschützte Route `/wishlist` mit Platzhalterseite im neuen Feature `wishlist`; Next.js: Route Group `(main)/(protected)/` mit `layout.tsx` und `requireUser`, Pfad für `?redirect=` über `src/proxy.ts` als Header `x-pathname`, `/wishlist` als Platzhalterseite mit eigenem `requireUser`) (Nuxt: globale Middleware `app/middleware/auth.global.ts` prüft `to.meta.groups` auf `protected`, Umleitung zum Login mit `?redirect=`; `/wishlist` als Platzhalter in `(main)/(protected)/`) — `feat(<projekt>): protect authenticated routes` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓

**Next.js-Sonderweg:** Sitzung serverseitig und cookie-basiert integrieren, mit handgeschriebenem Passwort-Hashing gegen die eigene DB (nicht json-server-auth) — `feat(next): add server-side authentication session`

**Nuxt-Sonderweg:** Session ebenfalls serverseitig (Nuxt-Server-Route, httpOnly-Cookie) gegen dieselbe `users`-Tabelle wie Next.js, nicht gegen json-server-auth — ein per Nuxt registrierter Account ist damit auch bei Next.js gültig — `feat(nuxt): add server-side authentication session`

**Meilenstein:** Anmeldung bleibt nach einem Reload erhalten und geschützte Seiten sind ohne Sitzung nicht erreichbar.

## Phase 9 – Persönliche Wishlist

Ziel: Angemeldete Benutzer verwalten ausschließlich ihre eigene Wishlist.

- [ ] Wishlist-Servicevertrag und Mutationsantworten je Projekt definieren (React: `features/wishlist/services/wishlist.service.ts` mit `getWishlist`, `addToWishlist`, `updateWishlistEntry`, `removeFromWishlist`, Antworten per Wishlist-Schema geprüft; json-server-auth liefert bei leerer Wishlist 403 statt `[]`; Next.js: `services/wishlist.service.ts` mit `getWishlist`, `findWishlistEntry`, `addToWishlist`, `createOwnWishlistEntry`, `replaceWishlistEntry`, `updateWishlistEntry`, `removeFromWishlist`, jeweils mit `userId` gefiltert, Zeilen über `toWishlist` geprüft, Prisma-Varianten auskommentiert) (Nuxt: Service aus Phase 3, Server-Routen `server/api/wishlist/index.get.ts`, `index.post.ts` (201, `{ destinationId }`), `[id].delete.ts` (204, fremde IDs 404), alle mit `requireUserSession`; `[id].put.ts` folgt mit Phase 10) — `feat(<projekt>): define wishlist API contract` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Destination zur Wishlist hinzufügen (React: `features/wishlist/store/wishlist.slice.ts` mit `fetchWishlist`/`addDestinationToWishlist`, Reset beim Abmelden; `AddToWishlistAction` über `renderActions` im Katalog; Basics-Variante mit direktem Service-Aufruf auskommentiert; Next.js: Server Action `addDestinationToWishlist` in `actions/wishlist.actions.ts` mit `requireUser` und `revalidatePath`, Client-Komponente `components/AddToWishlistButton.tsx` (`useTransition`, Gäste zum Login mit `?redirect=`) um das unveränderte `AddToWishlistAction`; die Katalogseite lädt die Wishlist mit und übergibt `added` je Karte; auf der Detailseite derselbe Button in der Seitenleiste, `added` über `findWishlistEntry`, `revalidatePath('/destinations', 'layout')` erfasst auch die Detailseiten) (Nuxt: `$fetch` an `POST /api/wishlist`, gemeinsame Daten über `app/composables/useWishlist.ts` (`useAsyncData` mit Key `wishlist`, `useRequestFetch` für das Cookie beim Server-Rendern, `watch` auf `loggedIn`), `AddToWishlistAction` aus Vue im Slot `actions`) — `feat(vue|react|nuxt|next): add destination to wishlist` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Persönliche Wishlist laden und anzeigen (React: `WishlistPage` mit `DestinationList` und `fetchWishlist`; Lade- und Merkfehler im Slice getrennt (`error`/`addError`); Basics-Variante mit `getWishlist` auskommentiert; Next.js: `(protected)/wishlist/page.tsx` als Server Component mit `getWishlist(user.id)`, `loading.tsx`/`error.tsx` wie in der Katalog-Übersicht; Raster als gemeinsame Server Component `components/DestinationGrid.tsx` mit `getHref`/`renderActions` (auch im Katalog)) (Nuxt: `(protected)/wishlist.vue` mit `useWishlist`, Lade-, Fehler- und Leerzustand) — `feat(vue|react|nuxt|next): add personal wishlist page` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Filterkomponente auf der Wishlist-Seite wiederverwenden (React: `DestinationFilters`, `filterDestinations` und `collectTags` unverändert auf der `WishlistPage`; Next.js: `UrlDestinationFilters`, `parseFilterParams`, `filterDestinations` und `collectTags` unverändert, Filter in der Adresse `/wishlist?…`) (Nuxt: Filter in `route.query` wie im Katalog) — `feat(<projekt>): enable filtering on wishlist page` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Filter und Wishlist an das Mockup angleichen (Filter als Karte mit sichtbaren Beschriftungen „Suche“, „Saison“, „Sortierung“ und Sortierrichtung, Tags als „Typen“ – gewählt gefüllt mit „×“; gilt für Katalog und Wishlist, Überschrift wieder in der Seite statt `heading`; Karten-Aktionen „Bearbeiten“/„Löschen“ wie im Mockup. Ohne Reiseübersicht (Phase 11) und „KI-Vorschläge“ (Phase 11a). React: `DestinationFilters.tsx`, Tests und Storys auf die neuen Beschriftungen angepasst. Vue: `DestinationFilters.vue` bereits angeglichen, Wishlist-Seite folgt mit Phase 9) (Nuxt: Markup aus Vue übernommen) — `feat(<projekt>): align filters and wishlist with mockup` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Destination aus Wishlist entfernen (React: `removeWishlistEntry` im Wishlist-Slice, `EditDeleteActions` mit Rückfrage in der Karte; „Bearbeiten“ gesperrt bis Phase 10; Basics-Variante mit `removeFromWishlist` auskommentiert; Next.js: Server Action `removeWishlistEntry` mit `requireUser` und `revalidatePath`, `EditDeleteActions` aus React mit `'use client'`, verbunden über `components/WishlistEntryActions.tsx` (`useTransition`)) (Nuxt: `EditDeleteActions` aus Vue, `$fetch` mit `DELETE /api/wishlist/:id` und `refresh()`) — `feat(<projekt>): remove destination from wishlist` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Doppelte Wishlist-Einträge verhindern (Abgleich über `destinationId`) (React: dreistufig – Button erst nach Laden der Wishlist aktiv, `condition` im Thunk gegen Doppelklick, `addToWishlist` prüft vor dem `POST` per `?userId=&destinationId=` und liefert einen vorhandenen Eintrag zurück; mit Tests; Next.js: Unique-Index `(user_id, destination_id)` mit `onConflictDoNothing`, Button während der Server Action gesperrt, `added` kennt der Server schon beim Rendern) (Nuxt: Button während des Speicherns gesperrt, Unique-Index mit `onConflictDoNothing`, `added` aus der gemeinsamen Wishlist schon beim Server-Rendern) — `fix(<projekt>): prevent duplicate wishlist entries` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Optimistische UI dort ergänzen, wo didaktisch sinnvoll (Vue, React) — `feat(vue|react): add optimistic wishlist updates`
- [x] (Vue Advanced) Wishlist-Mutationen (Hinzufügen, Entfernen, Update) über Pinia Colada `useMutation` kapseln (`features/wishlist/mutations/wishlist.mutations.ts` mit `setQueryData`/`invalidateQueries`, Abruf über `useWishlistQuery` in `queries/wishlist.query.ts`; der Pinia-Wishlist-Store bleibt als Basics-Variante; Update folgt mit den Formularen in Phase 10) — `feat(vue): add Pinia Colada wishlist mutations`
- [ ] Nicht angemeldete Benutzer zum Login weiterleiten (React: „Zur Wishlist“ auch für Gäste, Klick führt mit `state.from` zum Login und danach zurück in den Katalog; `/wishlist` selbst schützt `ProtectedRoutes`; Next.js: `AddToWishlistButton` schickt Gäste mit `?redirect=` samt Filtern zum Login, `/wishlist` schützt `(protected)/layout.tsx`) (Nuxt: „Zur Wishlist“ für Gäste mit `navigateTo` zum Login samt `?redirect=` und Filtern, `/wishlist` über `auth.global.ts`) — `fix(<projekt>): redirect guests from wishlist actions` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓

**Meilenstein:** Zwei unterschiedliche Benutzer sehen und bearbeiten getrennte Wunschlisten.

## Phase 10 – Formulare zum Anlegen und Bearbeiten

Ziel: Formulare demonstrieren die jeweils typische Formularbibliothek und Zod-Validierung.

- [x] Rollen-/Berechtigungskonzept für Destination-Änderungen je Projekt festlegen — `docs(<projekt>): define destination write permissions`

  **Entscheidung vom 14.12.2026 (alle vier Projekte):** Der Katalog (`destinations`) bleibt für alle nur lesbar; es gibt keine Rollen. Die Formulare dieser Phase arbeiten auf der **eigenen Wishlist**: „Anlegen“ = eigener Eintrag ohne Katalog-Bezug (`destinationId` fehlt, Einstieg über „+ Ziel hinzufügen“ im Header), „Bearbeiten“ = eigene Kopie ändern (Katalog bleibt unberührt), „Löschen“ = Eintrag entfernen. Jeder ändert nur eigene Einträge (json-server-auth `600` bzw. `user_id`-Prüfung in Nuxt/Next.js). Die folgenden Punkte „Destination anlegen/bearbeiten/löschen“ sind entsprechend als Wishlist-Eintrag zu lesen; Validierung über `createWishlistSchema`/`updateWishlistSchema`.
- [ ] Destination-Formularschema vervollständigen (React: `wishlistFormSchema` in `wishlist.schema.ts` mit den Feldern der Karte, Tags als kommagetrennter Text, Höchstdauer > Dauer, deutsche Meldungen; `slug` und `details` bei Wishlist-Einträgen optional – Entscheidung vom 14.12.2026; `toWishlistFormInput` für Startwerte; Next.js: `wishlist.schema.ts` identisch zur React-App, wird im Formular (React Hook Form) und in den Server Actions genutzt) (Nuxt: `shared/schemas/wishlist.schema.ts` aus Phase 2, im Formular und in den Server-Routen genutzt) — `feat(<projekt>): complete destination form schema` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Wiederverwendbare Formularfelder und Fehlermeldungen bauen (React: `FieldShell`, `InputField`, `PasswordField`, `Checkbox`, `FormError` aus Phase 8, neu `SelectField` und `TextAreaField` in `src/components`, alle mit Stories; Next.js: alle Felder unverändert aus React in `src/components` (`PasswordField` mit `'use client'`), ohne Stories) (Nuxt: Felder aus Vue in `app/components/`, neu `SelectField` und `TextAreaField`) — `feat(vue|react|nuxt|next): add destination form fields` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Destination anlegen (gemäß Entscheidung: eigener Wishlist-Eintrag; React: Modal „Ziel hinzufügen“ aus dem Header mit nativem `<dialog>` (`components/Modal.tsx`, Advanced per `createPortal`), `WishlistEntryForm` mit Saison-Chips und Reisedauer-Kacheln (`DurationPresets`), Thunk `createWishlistEntry`; Basics-Variante mit `createOwnWishlistEntry` auskommentiert; Next.js: `components/WishlistEntryForm.tsx` mit React Hook Form (`zodResolver(wishlistFormSchema)`) und `useActionState`, Rohwerte an die Server Action `createWishlistEntry`, die mit demselben Schema erneut prüft, Feldfehler vom Server per `setError`; `Modal` mit Portal erst im Browser (`useSyncExternalStore`), Header öffnet den Dialog über `AddWishlistEntryButton`; Login und Registrierung bleiben als Basics-Variante ohne React Hook Form) (Nuxt: `Modal`, `DurationPresets` und `WishlistEntryForm` aus Vue (Formular gibt die geprüften Rohwerte weiter), `AddWishlistEntryDialog` mit `$fetch` an `POST /api/wishlist`, die Route unterscheidet am Body zwischen `{ destinationId }` und Formularwerten) — `feat(vue|react|nuxt): add destination creation form` / `feat(next): add destination creation action` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Destination bearbeiten (gemäß Entscheidung: eigener Wishlist-Eintrag oder Kopie; React: „Bearbeiten“ auf der Wishlist-Karte öffnet `EditWishlistEntryDialog` mit demselben `WishlistEntryForm`, Startwerte aus `toWishlistFormInput`, Speichern per `PUT` über Thunk `editWishlistEntry`, damit geleerte optionale Felder wirklich entfallen; Basics-Variante mit `replaceWishlistEntry` auskommentiert; Next.js: „Bearbeiten“ in `WishlistEntryActions` öffnet `components/EditWishlistEntryDialog.tsx` mit demselben `WishlistEntryForm`, Startwerte per `toWishlistFormInput` auf dem Server vorbereitet, Server Action `editWishlistEntry` per `bind(null, id)` an `useActionState`, Speichern über `replaceWishlistEntry`) (Nuxt: `EditWishlistEntryDialog` mit `PUT /api/wishlist/:id` über `replaceWishlistEntry`, danach `refreshNuxtData('wishlist')`) — `feat(vue|react|nuxt): add destination editing` / `feat(next): add destination editing action` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Löschdialog und Destination-Löschung (bewusst ohne eigenen Dialog: Rückfrage „Wirklich entfernen?“ direkt in der Karte, Fokus auf „Abbrechen“ – Entscheidung vom 14.12.2026; React: `EditDeleteActions` und `removeWishlistEntry` aus Phase 9; Next.js: `EditDeleteActions` mit Server Action `removeWishlistEntry` aus Phase 9) (Nuxt: Rückfrage in der Karte aus Phase 9) — `feat(<projekt>): add destination deletion flow` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [x] (Vue Advanced) Anlegen, Bearbeiten und Löschen zusätzlich über Pinia Colada `useMutation` kapseln (umgesetzt mit den Punkten oben: `useCreateWishlistEntryMutation`, `useEditWishlistEntryMutation`, `useRemoveFromWishlistMutation` in `features/wishlist/mutations/wishlist.mutations.ts`; Store-Varianten jeweils auskommentiert) — `feat(vue): add Pinia Colada destination mutations`
- [x] Server-seitige Validierung in Nuxt und Next.js demonstrieren (Next.js: Validierung direkt gegen die eigene DB in Server Actions; umgesetzt in Next.js: `createWishlistEntry` und `editWishlistEntry` prüfen die Rohwerte erneut mit `wishlistFormSchema`, Feldfehler per `setError` im Formular; umgesetzt in Nuxt: `POST`/`PUT /api/wishlist` prüfen die Rohwerte mit `wishlistFormSchema` über `readValidatedForm` (422 mit `fieldErrors`)) — `feat(nuxt): validate destination mutations on server`, `feat(next): validate destination server actions`

**Meilenstein:** CRUD funktioniert in allen Varianten mit identischen Validierungsregeln.

## Phase 11 – Reiseplanung als erweiterte Ausbaustufe

> **Optionale Ausbaustufe** (Entscheidung vom 14.12.2026): wird erst nach Abschluss aller vier Apps umgesetzt, dann für alle gemeinsam. Mockup „Travel Planner – Reiseplanung“ vom 14.12.2026, Screenshots je Bereich in `docs/mockup/`. Datenmodell und Punkte am 23.12.2026 nach dem Mockup konkretisiert. Voraussetzung für die Übungen mit Reiseplänen im Nuxt-Workshop.

Ziel: Der Unterschied zwischen einem Reiseziel und einer konkreten geplanten Reise wird sichtbar.

**Datenmodell `Trip`** (gleicher flacher Typ für die Komponenten in allen vier Apps, unterschiedliche Speicherung):

- Eine Reise gehört zu genau einem Ziel aus der Wishlist, auch zu eigenen Zielen; dasselbe Ziel kann mehrmals geplant werden (kein Unique-Index).
- Typ `Trip`: `id`, `userId`, `wishlistId`, Kartendaten (`title`, `country`, `tags`, `imageUrl`, `price`, `duration`, optional `durationMax`), `startDate`, `endDate`, optional `notes`. Datumswerte als Text (`2027-04-12`).
- **React und Vue (Mock-API): flach.** Der Eintrag in `trips` enthält eine Kopie der Kartendaten, weil json-server keine Joins auf `wishlist` bietet. Spätere Änderungen am Wishlist-Eintrag wirken sich nicht auf die Reise aus.
- **Next.js und Nuxt (PostgreSQL): normalisiert.** Die Tabelle `trips` speichert nur `userId` (Fremdschlüssel, `cascade`), `wishlistId` (Fremdschlüssel, `no action`; nicht `restrict`, sonst kann das kaskadierende Löschen eines Benutzers scheitern, z. B. beim Aufräumen der E2E-Tests), `startDate`, `endDate` und `notes`, dazu eine Check-Regel für den Zeitraum. Der Service holt die Kartendaten per Join und liefert den flachen Typ `Trip`; Änderungen am Wishlist-Eintrag sind in der Reise sichtbar.
- Beim Anlegen prüft der Server, dass der Wishlist-Eintrag dem angemeldeten Benutzer gehört; der Fremdschlüssel allein stellt das nicht sicher.
- **Löschregel (Entscheidung vom 23.12.2026):** Ein Wishlist-Eintrag mit Reisen lässt sich nicht löschen. Next.js und Nuxt melden „Für dieses Ziel sind noch Reisen geplant.“ (Nuxt: Status `409`), React und Vue prüfen dieselbe Regel vor dem Löschen.
- Nicht gespeichert, sondern berechnet: Nächte und Status („in X Tagen“, „läuft gerade“, „vorbei“).

**Datumsregeln:** Das Enddatum liegt nach dem Startdatum. „Startdatum liegt in der Vergangenheit“ gilt nur beim Anlegen oder wenn das Startdatum geändert wird, sonst ließen sich laufende und vergangene Reisen nicht mehr bearbeiten.

- [ ] `Trip`-Typ und Zod-Schemas definieren (Datensatz, Anlegen, Bearbeiten, Formular) mit Unit-Tests für die Datumsregeln (React: `schemas/trip.schema.ts` – Formularschema als Funktion `createTripFormSchema({ today, originalStartDate })`, weil die Prüfung vom heutigen Tag und beim Bearbeiten vom bisherigen Startdatum abhängt; `utils/iso-date.ts` liefert den lokalen Kalendertag statt UTC; Vue: Schema, `iso-date.ts` und Tests unverändert aus React; Next.js: Schema aus React, `trip-dates.ts` unter `src/utils`; Nuxt: Schema in `shared/schemas`, `iso-date.ts` in `shared/utils` (App und Server), `trip-dates.ts` in `app/utils`) — `feat(<projekt>): define planned trip domain model` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Mock-API in React und Vue ergänzen: `"trips": []` in `mock-api/data.json` und `"/trips*": "600"` in `mock-api/routes.json` (`data.json` steht lokal auf `skip-worktree`: für den Commit aufheben, nur die leere Liste aufnehmen, danach wieder setzen) (React: `"/trips*": "600"`, Endpunkte in `services/endpoints.ts`; Vue: wie React; Next.js: entfällt – keine Mock-API; Nuxt: entfällt – keine Mock-API) — `feat(<projekt>): add authenticated trip endpoints` — Stand: React ✓ · Next.js – · Vue ✓ · Nuxt –
- [ ] Normalisierte Tabelle `trips` in Next.js und Nuxt definieren (Drizzle aktiv, Prisma zum Vergleich) und Migration erzeugen; gemeinsame Datenbank, daher nur von einer App ausführen (Next.js: `db/drizzle/schemas/trips.ts` mit `date({ mode: 'string' })`, Check-Regel `trips_date_range_check` und Indizes, Migration `0001_trips.sql`; Prisma-Modell `Trip` (Check-Regel nur in der SQL-Migration); Nuxt: Tabelle, Migration und Prisma-Modell wie Next.js (Kopien für den eigenständigen Workshop, ausgeführt von Next.js)) — `feat(<projekt>): add trips table` — Stand: React – · Next.js ✓ · Vue – · Nuxt ✓
- [ ] Geschützter Datenzugriff mit Eigentümerprüfung (React/Vue: `trip.service.ts` gegen die Mock-API, Next.js: Server Actions, Nuxt: Server-Routen; Kartendaten per Join; fremde Reisen wie nicht vorhandene behandeln) (React: Feature `features/trips` mit `trip.service.ts` und `trips.slice.ts`; `createTrip` lädt den Wishlist-Eintrag selbst über `GET /wishlist/:id` (`600`) und kopiert dessen Kartendaten, 403 gilt wie 404 als „nicht vorhanden“; die Wishlist nutzt das Feature, umgekehrt nicht; Vue: `trip.service.ts` aus React, dazu Pinia-Colada-Query `useTripsQuery` (Key `['trips', userId]`) und Mutationen in `trips.mutations.ts`; kein eigener Pinia-Store; Next.js: `services/trip.service.ts` (Join auf `wishlist`, `createTrip` prüft den Eintrag mit `userId`) und Server Actions in `actions/trip.actions.ts`; den heutigen Tag und beim Bearbeiten das bisherige Startdatum bestimmt der Server; Nuxt: `server/services/trip.service.ts` aus Next.js, Server-Routen `server/api/trips/` (GET, POST, PUT, DELETE); POST und PUT prüfen mit dem heutigen Tag des Servers, PUT liest das bisherige Startdatum aus der Datenbank) — `feat(<projekt>): add authenticated trip data access` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Geschützte Seite `/trips` mit Navigationspunkt „Meine Reisen“: „Kommende Reisen“ und „Vergangene Reisen“ chronologisch, Anzahl der Reisen und Summe der Nächte, Leerzustand mit Link zur Wishlist (React: `TripsPage` mit `TripCard`, Sortierung und Summen über `utils/trip-dates.ts`; Vue: `TripsPage.vue` mit `TripCard.vue` (Slot `actions`); Next.js: Server Component `(protected)/trips/page.tsx` mit `loading.tsx` und `error.tsx`; Nuxt: `pages/(main)/(protected)/trips.vue` mit `useTrips` (Key `'trips'`)) — `feat(<projekt>): add planned trips overview` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Modal „Reise planen“ mit Ziel, Start- und Enddatum (`type="date"`), Notizen, Fehlermeldungen und Hinweis zu Nächten und empfohlener Dauer (React: `PlanTripDialog` mit `TripDestinationPreview` und `TripForm`; Hinweis „passt zur empfohlenen Dauer“ bzw. „kürzer/länger als empfohlen“; Vue: `PlanTripDialog.vue` und `TripForm.vue` mit Vue Hook Form; das Schema entsteht einmal je Formular, ein neuer Tag oder eine andere Reise bekommt über `key` ein neues Formular; Next.js: Client-Komponente `PlanTripButton` mit `TripForm` (React Hook Form und `useActionState` wie `WishlistEntryForm`); Nuxt: `PlanTripDialog.vue` und `TripForm.vue` aus Vue; das Formular gibt Rohwerte an die Server-Route) — `feat(<projekt>): create trip from wishlist destination` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Wishlist-Karte erweitern: „Reise planen“ als primäre Aktion, darunter Bearbeiten und Löschen; bei geplanter Reise Hinweis „Geplant: April 2027“ mit Link zu `/trips` (React: Hinweis `TripPlannedHint` zur nächsten Reise; vergangene Reisen erzeugen keinen Hinweis; Vue: Wishlist-Seite nutzt `useTripsQuery` mit (gemeinsamer Cache); Next.js: Wishlist-Seite lädt die Reisen parallel mit `Promise.all`; Nuxt: Wishlist-Seite nutzt `useTrips` mit) — `feat(<projekt>): add trip planning to wishlist card` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Reisen bearbeiten und mit Rückfrage in der Karte löschen (das Ziel bleibt in der Wishlist) (React: `EditTripDialog` mit `originalStartDate`; `EditDeleteActions` nach `src/components` verschoben, weil Wishlist und Reisen sie nutzen, neu mit `confirmHint`; Vue: `EditTripDialog.vue`; `EditDeleteActions.vue` nach `src/components` verschoben, Prop `confirmHint`; Next.js: `TripActions` mit `editTrip.bind(null, id)` und `removeTrip`; Nuxt: `EditTripDialog.vue`, `EditDeleteActions.vue` mit `confirmHint`) — `feat(<projekt>): add trip management` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Löschen eines Wishlist-Eintrags mit geplanten Reisen verhindern und Meldung in der Karte zeigen (React: `removeWishlistEntry` fragt vorher `hasTripsForWishlistEntry` ab und meldet den Fehler über `removeErrorId` in der Karte; Vue: Prüfung in `useRemoveFromWishlistMutation` (merkt sich `failedId` für die Meldung in der Karte) und in der Store-Aktion `removeWishlistEntry`; Next.js: `removeWishlistEntry` prüft vorher mit `hasTripsForWishlistEntry` und fängt zusätzlich den Fremdschlüssel-Fehler `23503` ab; Nuxt: `DELETE /api/wishlist/:id` antwortet mit `409` (Prüfung vorher und Abfangen von `23503`)) — `feat(<projekt>): prevent deleting wishlist entries with trips` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Status anzeigen und laufende Reise hervorheben; in Next.js und Nuxt gibt der Server den heutigen Tag vor, sonst droht ein Hydration Mismatch (React: `getTripStatus` mit dem lokalen Tag aus `toIsoDate`, `TripStatusBadge`; Vue: wie React; Next.js: Seiten geben `today` auf dem Server vor; Nuxt: `useToday` legt den Tag per `useState` beim Server-Rendern fest) — `feat(<projekt>): add trip status indicators` — Stand: React ✓ · Next.js ✓ · Vue ✓ · Nuxt ✓
- [ ] Komponenten- und E2E-Tests (Anlegen, Datumsprüfung, Bearbeiten, Löschen, Schutz ohne Anmeldung) (React: Unit-Tests für Service und Datumsfunktionen, Komponententests `TripForm.spec.tsx`, `TripsPage.spec.tsx`, erweitertes `WishlistPage.spec.tsx`; Cypress `trips.cy.ts` mit neuem Kommando `cy.createTrip`; Vue: Unit-Tests und erster Komponententest `TripForm.spec.ts` mit `@vue/test-utils`, E2E folgt mit den Cypress-Tests der Vue-App; Next.js: Unit-Tests für Schema und Datumsfunktionen, Playwright `trips.spec.ts`; laufende Reisen legt `support/test-trips.ts` direkt in der Datenbank an; Nuxt: Unit-Tests für Schema, Datumsfunktionen und Server-Routen, Komponententest `TripForm.nuxt.spec.ts`, Playwright `trips.spec.ts` (auch: keine Reise zu fremdem Wishlist-Eintrag per API)) — `test(<projekt>): cover trip planning workflow` — Stand: React ✓ · Next.js ✓ · Vue ☐ · Nuxt ✓

**Bewusst nicht enthalten:** Die Suche nach Reisen bleibt offen, sie ist im Nuxt-Workshop eine Übung (Kapitel 24).

**Meilenstein:** Wishlist und konkrete Reiseplanung sind fachlich sauber getrennt.

## Phase 11a – KI-Vorschläge als erweiterte Ausbaustufe

> **Optionale Ausbaustufe** (Entscheidung vom 16.12.2026, Konzept vom 24.12.2026): eigenes Workshop-Thema „KI in Web-Apps“. Umsetzung im Branch `feature/ai-suggestions`, **nur in Next.js und Nuxt**, zuerst Next.js. React und Vue bekommen das Feature nicht, weil ihnen ein eigenes Backend für den API-Schlüssel fehlt. Mockup in `docs/mockup/ki-*.png`; `ki-2d` und `ki-2e` stammen aus einem früheren Entwurf, dort gehört unten ebenfalls die eingeklappte Entwickleransicht hin. Hintergrund: [WORKSHOP-THEMEN](./WORKSHOP-THEMEN.md), „Eigene Ziele mit KI anreichern“.

Ziel: Die Teilnehmer binden ein Sprachmodell sicher und nachvollziehbar in eine Web-App ein (Schlüssel nur auf dem Server, geprüfte Antworten, Bestätigung durch den Benutzer).

**Ablauf:** Der Button „✦ KI-Vorschläge“ steht auf jeder Seite im Header (links neben „+ Ziel hinzufügen“) und öffnet ein Seitenpanel; ohne Anmeldung führt er zum Login und danach zurück (Entscheidung vom 24.12.2026). Es schlägt Reiseziele vor, passend zu Reisezeitraum, häufigsten Typen der Wishlist und einem optionalen Wunsch.

**Datenquelle (`mode`, im Panel wählbar) und Provider (`provider`, in der Entwickleransicht wählbar):**

| `mode` | Antwort | Provider |
| --- | --- | --- |
| `database` | nur Ziele aus dem Katalog | `mock`, `rules`, `llm` |
| `external` | nur neue Ziele | `mock`, `llm` |
| `hybrid` (Standard) | beides, getrennt gruppiert | `mock`, `llm` |

- `mock`: feste Antwort (Lissabon, Amalfiküste, Porto) für UI-Entwicklung und Tests; ohne Prüfung gegen Wishlist und bereits gezeigte Ziele.
- `rules`: Berechnung ohne KI. Punkte = Ø Reisezeit der Monate im Zeitraum + 1,5 je Treffer mit den zwei häufigsten Typen + 1, wenn ein Wishlist-Ziel es als ähnlich führt; ab 7 „sehr gut“, ab 5,5 „gut“. Gleichstand bei den Typen: zuletzt gemerktes Ziel zuerst. Standard, wenn kein API-Schlüssel vorhanden ist; dann gilt `database`.
- `llm`: Google oder OpenAI über das AI SDK, bei neuen Zielen wahlweise mit Websuche.

**Bibliotheken (Next.js):** `ai`, `@ai-sdk/google` und `@ai-sdk/openai` (AI SDK 6, Entscheidung vom 24.12.2026), `react-day-picker` für den Reisezeitraum. Nuxt: `reka-ui` für den Kalender (Entscheidung vom 24.12.2026), ohne eigenes Aussehen und mit Tailwind gestaltet.

**Umgebungsvariablen:** `AI_PROVIDER` (`mock`, `rules`, `llm`), `AI_VENDOR` (`google`, `openai`), `AI_MODEL`, `AI_WEB_SEARCH`, `GOOGLE_GENERATIVE_AI_API_KEY`, `OPENAI_API_KEY`, `AI_DAILY_LIMIT` – nur auf dem Server.

**Regeln:**

- Der Server prüft jeden Treffer: Katalogziele nur mit vorhandener ID und nicht schon in der Wishlist; ein neues Ziel, das es im Katalog gibt (Titel und Land normalisiert), wird zum Katalogtreffer.
- Neue Ziele sind Schätzungen. Unbekannte Werte bleiben leer; gespeichert wird erst nach Prüfung im Formular und nur in der Wishlist (`destinationId` fehlt), nie in `destinations`. `details` und ein Slug werden mitgespeichert (Entscheidung vom 24.12.2026), damit auch Ziele der KI eine Detailseite haben.
- Tageslimit: 5 Anfragen pro Person und Tag, nur für `llm`; änderbar über `AI_DAILY_LIMIT`.
- Die Entwickleransicht ist immer vorhanden (Schulungsprojekt) und nach jedem Öffnen des Panels eingeklappt. Der API-Schlüssel erscheint nirgends.
- Quellen gelten für die gesamte Recherche, nicht für einzelne Ziele.

**Reisezeitraum:** zwei optionale Spalten in `users` (Entscheidung vom 24.12.2026), festgelegt auf der Wishlist-Seite. Er ist unabhängig von den Zeiträumen der geplanten Reisen in `trips`.

- [x] Konzept festlegen: Anwendungsfall, Anbieter, Server-Weg, Bibliotheken und Regeln; Mockup ablegen — `docs(roadmap): specify AI suggestions based on mockup`
- [ ] Reisezeitraum speichern: optionale Spalten in `users` mit Check-Regel, Migration (Drizzle aktiv, Prisma zum Vergleich), Schema, Service und Datumsfunktionen mit Unit-Tests (Next.js: Spalten `travel_start_date` und `travel_end_date` mit Check-Regel `users_travel_period_check` (beide leer oder beide gesetzt, Ende nach Start), Migration `0002_travel_period.sql`; `schemas/travel-period.schema.ts`, `services/travel-period.service.ts`, `utils/travel-period.ts`; der Zeitraum gehört bewusst nicht zu `PublicUser`; Nuxt: gleiche Migration kopiert, Schema und Datumsfunktionen in `shared/`, weil Seite und Server sie brauchen, dafür `daysBetween` von `app/utils/trip-dates.ts` nach `shared/utils/iso-date.ts` verschoben) — `feat(<projekt>): add travel period to users` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Reisezeitraum auf der Wishlist-Seite festlegen, ändern und entfernen: Leiste mit Zeitraum und Anzahl der Ziele, Kalender mit Bereichsauswahl im Modal (Next.js: Server Component `WishlistSummary` über den Filtern, `TravelPeriodButton` mit Modal und `TravelPeriodCalendar` als Hülle um `react-day-picker`, gestaltet über `classNames` statt der mitgelieferten CSS-Datei; Server Action `updateTravelPeriod` prüft mit dem heutigen Tag des Servers; Playwright `travel-period.spec.ts`; Nuxt: Server-Routen `GET`, `PUT` und `DELETE` unter `/api/travel-period`, Composable `useTravelPeriod`, `WishlistSummary` mit `TravelPeriodDialog` und `TravelPeriodCalendar` aus den Bausteinen von `RangeCalendar` (`reka-ui`), nach außen nur Text im Format `JJJJ-MM-TT`) — `feat(<projekt>): add travel period selection` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Bild bei eigenen Zielen optional machen; ohne Bild zeigen die Karten von Wishlist und Reisen das Streifenmuster (Next.js: `imageUrl` darf in `wishlist.schema.ts` leerer Text sein, die Spalte bleibt `NOT NULL`, daher keine Migration; angepasst sind `DestinationCard`, `TripCard` und `TripDestinationPreview`; in React und Vue bleibt das Bild Pflicht; Nuxt: dieselben drei Komponenten, ohne Bild ein leeres Element mit `slot`) — `feat(<projekt>): make image optional for own destinations` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Zod-Schemas für Anfrage, Treffer und Antwort sowie die Prüfung der Treffer (IDs, Dubletten, Ausschlüsse) mit Unit-Tests (Next.js: `schemas/suggestion.schema.ts`; `createSuggestionChecker` in `lib/ai/check-suggestion.ts` prüft jeden Treffer einzeln, damit das auch beim Streaming geht, höchstens drei je Topf; andere Namen für dasselbe Ziel erkennt der Vergleich nicht; Nuxt: Schemas in `shared/schemas/`, Prüfung in `server/ai/check-suggestion.ts`, von Anfang an mit den Feldern für Foto und Detailseite) — `feat(<projekt>): define AI suggestion schemas` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Provider hinter einem gemeinsamen Interface (Strategie-Muster), zuerst `mock` und `rules`, Auswahl über ENV, mit Unit-Tests (Next.js: Interface `SuggestionProvider` in `lib/ai/providers/types.ts` mit asynchronem Generator, Provider in `lib/ai/providers/`; `resolveSelection` prüft Provider und Datenquelle auf dem Server; ohne oder mit abgelaufenem Reisezeitraum rechnet `rules` mit der mittleren Reisezeit 3, der Freitext-Wunsch bleibt dort unberücksichtigt; `AI_MOCK_DELAY_MS` verzögert `mock`, um die Lade-Ansicht zu sehen; Nuxt: `server/ai/providers/`, Einstellungen über `runtimeConfig.ai`, daher `NUXT_AI_PROVIDER` und `NUXT_AI_MOCK_DELAY_MS`) — `feat(<projekt>): add suggestion providers` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Tabelle `suggestion_requests` und Tageslimit (Next.js führt die Migration aus) (Next.js: Migration `0003_suggestion_requests.sql`, `services/suggestion-request.service.ts`; `reserveRequest` trägt die Anfrage vor dem Modellaufruf ein und sperrt dafür die Zeile des Benutzers, damit gleichzeitige Anfragen das Limit nicht umgehen; scheitert der Start, wird der Eintrag zurückgenommen, abgebrochene Anfragen zählen mit; der Tag beginnt um Mitternacht deutscher Zeit; Nuxt: dieselbe Tabelle, Migration als Kopie für den Workshop, Limit über `NUXT_AI_DAILY_LIMIT`) — `feat(<projekt>): add suggestion request limit` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Server-Endpunkt `POST /api/suggestions` mit Streaming und Abbruch, `GET` für Limit und verfügbare Provider; Statuscodes 400, 401, 429 und 502 (Next.js: Route Handler `app/api/suggestions/route.ts` statt Server Action, wegen Streaming, Abbruch und Statuscodes; Antwort als NDJSON, eine Zeile je Ereignis (`suggestEventSchema`), am Ende `done` mit der ganzen Antwort; `POST` wartet auf das erste Ergebnis, damit ein Fehler beim Start noch 502 ergibt, spätere Fehler kommen als Ereignis `error`; Ablauf in `lib/ai/run-suggestions.ts`, Daten in `services/suggestion.service.ts`; Unit-Tests mit nachgebautem Provider; Nuxt: Server-Routen `server/api/suggestions/index.get.ts` und `index.post.ts`; h3 meldet eine geschlossene Verbindung nicht an den Stream, daher hört die Route für den Abbruch auf `close` der Antwort) — `feat(<projekt>): add AI suggestions endpoint` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Seitenpanel mit Datenquelle und Wunsch, Lade-, Fehler- und Limit-Ansicht; Zustand als Discriminated Union (Next.js: Übergänge als `useReducer` in `hooks/suggestions-reducer.ts` mit Unit-Tests, Netzwerk und `localStorage` im Hook `useSuggestions`; der Hook lebt mit `SuggestionsButton` im Header, damit Ergebnisse beim Schließen und beim Seitenwechsel erhalten bleiben; `Modal` mit `placement="side"`, `subtitle` und `footer`, dazu `onCancel`, weil der Browser den Dialog bei Escape sonst am Zustand vorbei schließen kann; Ergebnisse zunächst als einfache Karten; Nuxt: Composable `useSuggestions` mit derselben Übergangsfunktion in `app/utils/suggestions-reducer.ts`, ohne `useReducer`; Button gleich auf jeder Seite, ohne Anmeldung zum Login) — `feat(<projekt>): add AI suggestions panel` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Ergebniskarten nach „Aus dem Katalog“ und „Neue Ziele“ gruppiert, Übernahme per „+ Zur Wishlist“ bzw. „Prüfen & hinzufügen“ im vorausgefüllten Formular (Next.js: `SuggestionCard` mit `SuggestionActions`, `SuggestionSources` für „Quellen der KI“; Katalogziele über die vorhandene Server Action `addDestinationToWishlist`, neue Ziele über `AddWishlistEntryDialog` mit Startwerten aus `toSuggestionFormInput`; der Dialog steht neben dem Panel, weil Escape sonst durch das Portal beide schließt; unbekannte Werte bleiben im Formular leer; Nuxt: Katalogziele über `POST /api/wishlist`, Aktionen als Slot `actions`, `AddWishlistEntryDialog` meldet `success` und der Header wechselt danach selbst zur Wishlist) — `feat(<projekt>): add AI suggestion cards` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Entwickleransicht mit Umschaltern, Kennzahlen und den Tabs „Übersicht“, „Prompt“ bzw. „Berechnung“ und „Rohantwort“ (Nuxt: „Prompt“ und „Berechnung“ als eigene Komponenten `SuggestDevPrompt` und `SuggestDevRules`) — `feat(<projekt>): add AI developer view` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Provider `llm` mit Google und OpenAI: Structured Output mit Zod, optionale Websuche mit Quellen, Token-Verbrauch (Next.js: `lib/ai/providers/llm.ts` mit Einstellungen, Prompts und Ausgabeschema in `lib/ai/llm/`; AI SDK 6 mit `streamText` und `Output.object`, weil `streamObject` abgekündigt ist; Websuche als eigener Aufruf davor, nur bei neuen Zielen; das Modell bekommt ein lockeres Schema, jeder Eintrag wird danach gekürzt und geprüft; Fehlertexte der Anbieter erscheinen nirgends, im Server-Log steht nur der Statuscode; Unit-Tests mit `MockLanguageModelV3`; Nuxt: Schlüssel über `runtimeConfig` an `createGoogleGenerativeAI` bzw. `createOpenAI`, daher `NUXT_GOOGLE_GENERATIVE_AI_API_KEY` und `NUXT_OPENAI_API_KEY`) — `feat(<projekt>): add LLM suggestion provider` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Foto zu neuen Zielen anzeigen und beim Speichern übernehmen (Entscheidung vom 24.12.2026) (Next.js: Das Modell liefert mit dem Vorschlag einen Suchbegriff, `services/wikimedia.service.ts` nimmt zuerst das bei Wikidata hinterlegte Foto des Ziels oder eines Höhepunkts und sucht erst danach mit dem Begriff bei Wikimedia Commons, ohne Schlüssel; die Suche allein reicht nicht, sie weist Programme oft als überlastet ab; Bildadressen würde das Modell erfinden, LoremFlickr scheidet wegen einer Bot-Prüfung aus; ohne Treffer bleibt „kein Bild“; `ImageSource` verlinkt auf allen Karten die Seite mit Urheber und Lizenz, abgeleitet aus der Bildadresse, daher keine Migration; `mock` liefert ein festes Bild; Nuxt: derselbe Service in `server/services/`, ohne den Hinweis `cache: 'no-store'`, weil Nitro `fetch` nicht zwischenspeichert) — `feat(<projekt>): add photos to AI suggestions` — Stand: Next.js ✓ · Nuxt ✓
- [ ] Detailseite für gespeicherte Ziele der KI unter der vorhandenen Adresse `/destinations/[slug]` (Next.js: Die Seite sucht erst im Katalog, dann in der eigenen Wishlist; Slug aus Name und Ländercode des Modells über `utils/slug.ts`; `createSuggestedWishlistEntry` speichert Slug und `details` in den vorhandenen Spalten, keine Migration, und holt Fotos für die Höhepunkte von Wikimedia Commons; fehlende Angaben lassen den Abschnitt weg, statt „Zur Wishlist“ gibt es „Reise planen“; Nuxt: Die Seite nimmt das Ziel aus der schon geladenen Wishlist (`useWishlist`), ohne eigene Abfrage; Slug und `details` gehen als `extras` an `POST /api/wishlist`, Fotos der Höhepunkte in `server/ai/highlight-images.ts`) — `feat(<projekt>): add detail page for AI destinations` — Stand: Next.js ✓ · Nuxt ✓
- [ ] E2E-Tests mit dem Provider `mock` (keine echten Modellaufrufe in Tests und CI) (Next.js: `suggestions.spec.ts` mit Seitenhelfer `support/suggestions-panel.ts`; er wählt `mock` vor und sperrt Anfragen an `llm` schon im Browser, auch wenn der laufende Dev-Server `AI_PROVIDER=llm` nutzt; Fehler und Tageslimit beantwortet der Test anstelle des Servers; Nuxt: Der Testserver startet immer selbst und bekommt in der `playwright.config.ts` `NUXT_AI_PROVIDER=mock` und kein Modell, die Sperre im Browser entfällt) — `test(<projekt>): cover AI suggestions` — Stand: Next.js ✓ · Nuxt ✓

**Später (noch nicht geplant):** Eigene Wishlist-Einträge mit KI anreichern (`details` per Structured Output, Prüfung mit Zod, Vorschlag erst nach Bestätigung speichern) — `feat(<projekt>): enrich own wishlist entries with AI`

**Meilenstein:** KI-Vorschläge funktionieren in Next.js und Nuxt ohne offenen API-Schlüssel im Browser, mit geprüften Antworten und auch ganz ohne KI (`rules`).

## Phase 11b – Nuxt Modules und Layers

> **Nur Nuxt** (Entscheidung vom 25.12.2026): zeigt die beiden Erweiterungswege von Nuxt an echtem Code statt an Demo-Beispielen. React, Next.js und Vue sind nicht betroffen. Reihenfolge: zuerst das Modul (neu, verschiebt nichts), danach die Layer.

Ziel: Die Teilnehmer sehen, wie ein Modul innen aufgebaut ist und wie Layer eine App in wiederverwendbare Teile zerlegen.

**Modul `modules/trip-calendar/`** (lokales Modul, Nuxt registriert Module in `modules/` automatisch):

- `defineNuxtModule` mit Optionen in der `nuxt.config.ts` (`tripCalendar: { productName: 'Travel Planner' }`), weitergereicht per `runtimeConfig`.
- `addServerHandler`: `GET /api/trips/:id/calendar.ics` liefert die Reise als iCal-Datei, mit `requireUserSession` und Eigentümerprüfung wie die übrigen Trip-Routen; fremde Reisen ergeben 404.
- `addImports` stellt das Composable `useTripCalendarLink(trip)` bereit, `addComponents` den Button `TripCalendarButton` für die Reisekarte.
- Ganztägige Termine (`DTSTART;VALUE=DATE`), Enddatum laut iCal exklusiv; die `.ics`-Erzeugung als reine Funktion, damit sie ohne Server testbar ist.

**Layer `layers/ui`** (Design-System): Tailwind-Theme (`styles.css`), neutrale Bausteine (`FieldShell`, `InputField`, `TextAreaField`, `Modal`, `EmptyState`, `ErrorState`, `LoadingState`, `FormError`, `EditDeleteActions`) und die `format-*`-Utils, dazu eine `app.config.ts` mit Markenname und Farbvarianten. Übungsbeispiele: gleichnamige Komponente in der App überschreibt den Layer (`EmptyState`), `app.config.ts` der App überschreibt Werte des Layers teilweise.

**Layer `layers/auth`** (Feature-Layer): Seiten `login` und `register`, Layout `auth.vue`, Middleware `auth.global.ts`, Server-Routen `/api/auth/*`, `auth.service.ts`, Auth-Schemas und die Einbindung von `nuxt-auth-utils`. Zeigt, dass ein Layer Seiten, Server-Routen und Module mitbringt und die Reihenfolge der Layer entscheidet. Datenbankzugriff (`server/utils/db.ts`, Tabelle `users`) bleibt in der App; der Layer nutzt ihn über die automatischen Importe. Später als Git-Layer (`extends: ['github:…']`) in anderen Nuxt-Projekten nutzbar.

**Verschieben statt auskommentieren:** Beim Umbau auf Layer wandern vorhandene Dateien mit `git mv`, damit die Historie erhalten bleibt; die Vitest-Projekte und ESLint müssen `layers/**` mit einschließen.

- [ ] Lokales Modul `trip-calendar` mit Optionen, Server-Route `GET /api/trips/:id/calendar.ics`, Composable `useTripCalendarLink` und Komponente `TripCalendarButton` in der Reisekarte; Unit-Tests für die `.ics`-Erzeugung und die Route (Eigentümerprüfung, 401, 404) (Nuxt: `modules/trip-calendar/index.ts` meldet alles an, der Code liegt in `runtime/`; Kit-Funktionen aus `nuxt/kit`, daher kein zusätzliches Paket; Option `productName` über `runtimeConfig.tripCalendar`, überschreibbar mit `NUXT_TRIP_CALENDAR_PRODUCT_NAME`; `createTripCalendar` als reine Funktion mit Zeilenumbruch nach 75 Bytes und geschützten Sonderzeichen, `DTEND` ist der Tag nach der Abreise; die Route nutzt den `trip.service.ts` der App; Button als Link mit `download` im Slot `actions` der Reisekarte; Komponententest `TripCalendarButton.nuxt.spec.ts`; Vitest und `tsconfig` um `modules/**` ergänzt) — `feat(nuxt): add trip calendar module` — Stand: React – · Next.js – · Vue – · Nuxt ✓
- [ ] Layer `layers/ui` mit Theme, Bausteinen, `format-*`-Utils und `app.config.ts`; Vitest und ESLint um `layers/**` ergänzen; bestehende Komponententests laufen unverändert (Nuxt: zusätzlich `SelectField`, `PasswordField` und `Checkbox`, damit `layers/auth` keine Bausteine der App braucht; `styles.css` mit `@source "../../"`, sonst fehlen im CSS die Klassen, die nur im Layer vorkommen; Bausteine und Utils kommen in der App per Auto-Import, weil feste Pfade das Überschreiben umgehen; `app.config.ts` mit `brand` und `tones`, gelesen in `app.vue`, `AppHeader` und `auth.vue`; `format-coordinates` mit eigenem Typ statt des Schemas der App; in `DestinationCard.nuxt.spec.ts` nur die zwei Importpfade auf `#layers/ui/…` umgestellt; ESLint: Ordner des Layers in `dirs`, `#layers/…` in der Importreihenfolge) — `refactor(nuxt): extract ui layer` — Stand: React – · Next.js – · Vue – · Nuxt ✓
- [ ] Layer `layers/auth` mit Seiten, Layout, Middleware, Server-Routen, Service und Schemas der Anmeldung; bestehende Unit-, Komponenten- und E2E-Tests der Anmeldung laufen unverändert (Nuxt: dazu `auth-screens`, `password-strength` und `redirect`; `user.schema.ts` und `types/auth.d.ts` ziehen mit um; Importe über `#layers/auth/shared/…`, weil `#shared` auch im Layer auf die App zeigt; `server/utils/db.ts` der App reicht die Tabelle `users` weiter, damit sie wie `db` automatisch importiert wird; `readValidatedForm` und `UserMenu` bleiben in der App; `form-errors.ts` nach `layers/ui`, weil App und Anmeldung sie nutzen; `layers/auth/server/test/nitro-stubs.ts` verweist auf die Stubs der App, dadurch bleiben die Tests unverändert; `@source` in `styles.css` umfasst jetzt alle Layer; unter `layers/` gewinnt der im Alphabet spätere, also `ui` vor `auth`) — `refactor(nuxt): extract auth layer` — Stand: React – · Next.js – · Vue – · Nuxt ✓
- [ ] E2E-Schritt „Reise als Kalender-Datei herunterladen“ in `trips.spec.ts` (Download prüfen: Dateiname, `BEGIN:VEVENT`, Zeitraum) — `test(nuxt): cover trip calendar export` — Stand: React – · Next.js – · Vue – · Nuxt ☐

**Meilenstein:** Die Nuxt-App enthält ein eigenes Modul und zwei Layer, alle Tests laufen unverändert weiter.

## Phase 12 – Tests

Ziel: Fachlogik, zentrale Komponenten und kritische Benutzerabläufe sind abgesichert (volle QA des Referenz-Workspace; die curriculum-spezifische Reduktion je Workshop erfolgt erst in Phase 15).

**Unit Tests**

- [ ] Filter- und Sortierfunktionen (React: bereits in Phase 6 mit `filter-destinations.spec.ts`, 9 Tests) (Nuxt: `app/utils/filter-destinations.spec.ts` und `destination-filter-params.spec.ts` aus Phase 6) — `test(<projekt>): cover destination filtering utilities` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [ ] Zod-Schemas (React: Specs für Destination (Slugs), User, Auth und Wishlist-Formular; `mock-data.spec.ts` prüft alle Demodaten gegen das Schema, eindeutige IDs/Slugs und gültige `similarDestinationIds`) (Nuxt: Specs in `shared/schemas/`, dazu `server/db/seed/destinations.spec.ts` für die Seed-Daten) — `test(<projekt>): cover domain validation schemas` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [ ] Auth-Stores/Slices (React: `auth.slice.spec.ts` – Login mit/ohne „Angemeldet bleiben“, gesendete Felder, deutsche Fehlermeldung, Registrierung, Abmelden, Sitzung nach Reload wiederherstellen bzw. abgelaufene verwerfen; dazu `auth-storage.spec.ts` und `jwt.spec.ts` aus Phase 8) (Nuxt: kein Store – stattdessen Tests der Server-Routen mit Nitro-Stubs aus `server/test/nitro-stubs.ts`: Login (Sitzung ohne Hash, 401 bei falschem Passwort und unbekannter E-Mail, 422), Registrierung (Hash, 409, 422); dazu Wishlist-Routen (`POST`, `PUT`, `DELETE`: nur eigene Einträge, 401, 404, 422)) — `test(<projekt>): cover authentication state` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [ ] Formularvalidierung je Framework (React: Storybook-Play-Tests über `@storybook/addon-vitest` – `LoginPage.stories.tsx`, `RegisterPage.stories.tsx` (Pflichtfelder, Zustimmung, Passwortstärke) und `WishlistEntryForm.stories.tsx`; zusätzlich React Testing Library mit `user-event` – `WishlistEntryForm.spec.tsx`, `LoginPage.spec.tsx`, `RegisterPage.spec.tsx`, Hilfe `renderWithProviders` in `src/test-utils.tsx`; Schemas per Vitest) (Nuxt: `@nuxt/test-utils` mit `mountSuspended`; `WishlistEntryForm.nuxt.spec.ts` (Pflichtfelder, Rohwerte an `onSubmit`, Serverfehler) und `(auth)/login.nuxt.spec.ts` (keine Anfrage bei ungültigen Eingaben, Meldung bei 401 über `registerEndpoint`); Vitest-Projekte `unit` (node) und `nuxt` (happy-dom) mit eigener `sequence.groupOrder`) — `test(<projekt>): cover destination forms` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓

**Komponenten- und Integrationstests**

- [ ] Destination Card und Liste (React: Storybook-Play-Tests in `DestinationCard.stories.tsx`/`DestinationList.stories.tsx` und React Testing Library in `DestinationCard.spec.tsx` (Formatierung, Tags, `onOpen`, Aktionen) und `DestinationList.spec.tsx` (Laden, Fehler mit Retry, Leerzustand, Aktionen je Eintrag, `onOpen`)) (Nuxt: `DestinationCard.nuxt.spec.ts`) — `test(<projekt>): cover destination presentation` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [ ] Suche, Filter und Sortierung (React: Storybook-Play-Tests in `DestinationFilters.stories.tsx`; React Testing Library in `DestinationFilters.spec.tsx` (Eingaben, Richtung, Tag-Chips, Zurücksetzen) und Integrationstest `DestinationsPage.spec.tsx` mit Store, Thunk und Filterlogik gegen gemockte API) (Nuxt: `DestinationFilters.nuxt.spec.ts` (Suche, Tags, Sortierrichtung über `update:modelValue`)) — `test(<projekt>): cover destination filters` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [ ] Wishlist-Mutationen (React: Storybook-Play-Tests in `EditDeleteActions.stories.tsx` und `WishlistEntryForm.stories.tsx`; React Testing Library: `WishlistPage.spec.tsx` (Entfernen mit Rückfrage, Abbrechen, Fehler; Bearbeiten im Dialog per PUT, Fehler hält den Dialog offen) und `DestinationsPage.wishlist.spec.tsx` (Gäste zum Login, gemerkte Ziele, Hinzufügen mit Doppelklick-Schutz, Fehler); `showModal`-Ersatz für jsdom in `test-setup.ts`) (Nuxt: `EditDeleteActions.nuxt.spec.ts` (Rückfrage, Abbrechen, gesperrtes Bearbeiten); die Routen selbst in den Unit-Tests der Server-Routen) — `test(<projekt>): cover wishlist interactions` — Stand: React ✓ · Next.js ☐ · Vue ☐ · Nuxt ✓
- [ ] (Später) Komponententests mit Cypress für ausgewählte Komponenten (z. B. `DestinationFilters`, `EditDeleteActions`, `Modal`): `component`-Konfiguration in der Cypress-Config, Nx-Target `component-test` (in `nx.json` bereits vorgesehen); ergänzt React Testing Library und Storybook-Play-Tests, kein Ersatz — `test(<projekt>): add Cypress component tests`

**Cypress E2E**

**Entscheidung vom 22.12.2026: Playwright für Next.js und Nuxt.** Die E2E-Projekte sind unabhängig voneinander; React und Vue bleiben bei Cypress. Nuxt nutzt die Playwright-Anbindung von `@nuxt/test-utils/playwright` (baut und startet die App selbst, `goto` wartet auf die Hydration), Next.js normales Playwright mit `webServer` (eine vergleichbare Anbindung gibt es für Next.js nicht). Beide testen gegen die vorhandene Datenbank und räumen nur eigene Testbenutzer (`e2e-…@example.com`) auf. Inhalte der Specs wie bei Cypress, umgesetzt mit Fixtures und Page Objects statt `cy.*`-Kommandos.

- [ ] Gleichartige Cypress-Kommandos und Fixtures je E2E-Projekt (gleiche Namen und Signaturen in allen vier Projekten: `cy.createUser`, `cy.login` (per API, mit `cy.session`), `cy.loginViaUi`, `cy.addToWishlist`, `cy.createWishlistEntry`; Page Objects in `app.po.ts`; Fixtures `users.json`, `catalog.json`, `wishlist-entry.json`; neuer Benutzer je Test statt Datenbank-Reset; Cypress-Bordmittel statt Testing Library; Mock-API-URL über `expose.apiUrl`, Webserver startet App und Mock-API) (Nuxt: Playwright statt Cypress – Fixtures `newUser`/`user` (Registrierung per API über `page.request`, teilt die Cookies mit der Seite) und Page Object `AppPage` in `src/support/`, Aufräumen der Testbenutzer in `global-setup.ts`/`global-teardown.ts`) (Next.js: Playwright mit `webServer` – ohne API-Routen entstehen Benutzer, gemerkte Ziele und eigene Einträge über die Oberfläche (`registerViaUi`, `addToWishlistViaUi`); `AppPage.search` wiederholt die Eingabe, bis die Suche in der Adresse steht (sonst geht Tippen vor der Hydration verloren); Build mit eigener `tsconfig.build.json`) — `test(<projekt>): add Cypress commands and fixtures` — Stand: React ✓ · Next.js ✓ · Vue ☐ · Nuxt ✓
- [ ] Öffentliche Destination-Ansicht (React: `destinations.cy.ts` – Katalog mit allen Zielen, Suche, Saison- und Tag-Filter, Sortierung nach Preis in beide Richtungen, Leerzustand mit Zurücksetzen; Detailseite per Klick und per Direktaufruf, „Ähnliche Ziele“, unbekannter Slug; Gäste landen bei „Zur Wishlist“ und `/wishlist` auf dem Login; erwartete Werte aus `catalog.json`) (Nuxt: `destinations.spec.ts`, zusätzlich Filter in der Adresse nach dem Neuladen, Status 404 und Fehlerseite) (Next.js: `destinations.spec.ts` ohne Status-Check beim unbekannten Slug – `notFound()` im Suspense-Bereich wird gestreamt, Status 200) — `test(e2e): cover public destination browsing` — Stand: React ✓ · Next.js ✓ · Vue ☐ · Nuxt ✓
- [ ] Registrierung und Login (React: `auth.cy.ts` – Registrierung mit direkter Anmeldung, Pflichtfelder, doppelte E-Mail; Login mit Sitzung im sessionStorage, „Angemeldet bleiben“ übersteht Neuladen, falsches Passwort; Rücksprung nach dem Login zu `/wishlist` bzw. zur Detailseite; Abmelden über das Konto-Menü sperrt geschützte Seiten wieder) (Nuxt: `auth.spec.ts` mit `httpOnly`-Cookie von nuxt-auth-utils statt Browser-Speicher, ohne „Angemeldet bleiben“) (Next.js: `auth.spec.ts` mit verschlüsseltem Cookie `travel_planner_session`, „Angemeldet bleiben“ über das Ablaufdatum des Cookies) — `test(e2e): cover authentication workflow` — Stand: React ✓ · Next.js ✓ · Vue ☐ · Nuxt ✓
- [ ] Wishlist-Ablauf (React: `wishlist.cy.ts` – leere Wishlist mit Weg in den Katalog; Ziel im Katalog und auf der Detailseite merken, bleibt nach Neuladen gemerkt; Detailseite aus der Wishlist öffnen; Suche in der Wishlist; Entfernen mit Rückfrage und Abbrechen; Benutzerwechsel ohne Neuladen zeigt nur die eigene Wishlist) (Nuxt: `wishlist.spec.ts`) (Next.js: `wishlist.spec.ts`; Klick auf der Detailseite per `toPass` wiederholt, bis der Button umschaltet) — `test(e2e): cover personal wishlist workflow` — Stand: React ✓ · Next.js ✓ · Vue ☐ · Nuxt ✓
- [ ] Destination-CRUD (React: `destination-management.cy.ts` – eigenes Ziel über „+ Ziel hinzufügen“ anlegen (mit Dauer-Voreinstellung, bleibt nach Neuladen, keine Detailseite), Prüfungen im Formular ohne Speichern, Dialog verwerfen; im Dialog bearbeiten inkl. geleerter Höchstdauer (PUT); Löschen mit Rückfrage. Katalog-Ziele selbst sind schreibgeschützt (`444`), daher CRUD über eigene Einträge) (Nuxt: `destination-management.spec.ts`) (Next.js: `destination-management.spec.ts`, „ohne Speichern“ erkennt Server Actions am Header `Next-Action`) — `test(e2e): cover destination management workflow` — Stand: React ✓ · Next.js ✓ · Vue ☐ · Nuxt ✓
- [ ] Gleiche Kern-Spezifikation gegen alle vier Apps ausführen — `test(e2e): align critical flows across applications`

**Meilenstein:** Die wichtigsten fachlichen Abläufe laufen automatisiert gegen alle Frontends.

## Phase 13 – Qualität, Performance und Barrierefreiheit

Ziel: Die Referenzimplementierungen sind stabil genug, um daraus Schulungsprojekte abzuleiten.

- [ ] Linting, Typecheck und Tests als gemeinsame Nx-Targets — `chore(tooling): add unified quality checks`
- [ ] Nx-Affected-Workflow prüfen — `chore(nx): optimize affected project checks`
- [ ] Bilder und responsive Bildgrößen optimieren — `perf(<projekt>): optimize destination images`
- [ ] Nuxt- und Next.js-Renderingstrategie dokumentieren — `docs(rendering): compare Nuxt and Next.js strategies`
- [ ] Lighthouse-Prüfung durchführen und Hauptprobleme beheben — `perf(<projekt>): improve Lighthouse results`
- [ ] Formulare und Dialoge auf Barrierefreiheit prüfen — `fix(<projekt>): improve form and dialog accessibility`
- [ ] Fehlerbehandlung und Benachrichtigungen vereinheitlichen — `refactor(<projekt>): align application error feedback`

**Meilenstein:** Alle Apps bestehen Linting, Typecheck und Tests und erreichen ein vergleichbares Qualitätsniveau.

## Phase 14 – CI und Dokumentation

Ziel: Jeder Branch und Pull Request wird reproduzierbar geprüft.

- [ ] CI für Installation, Linting und Typecheck — `ci(quality): add lint and typecheck pipeline`
- [ ] Unit- und Integrationstests in CI — `ci(test): add automated test pipeline`
- [ ] Cypress-Tests für die vier Apps in CI — `ci(e2e): run application end-to-end tests`
- [ ] Nx-Caching in CI konfigurieren — `ci(nx): enable Nx task caching`
- [ ] Architekturentscheidungen als ADRs dokumentieren — `docs(architecture): add architecture decision records`
- [ ] Framework-Vergleich dokumentieren — `docs(frameworks): compare framework implementations`
- [ ] Setup-, lokale API- und Testdokumentation je Projekt vervollständigen — `docs(<projekt>): complete project documentation`

**Meilenstein:** Ein frischer Checkout lässt sich installieren, starten, testen und nachvollziehen.

## Phase 15 – Workshop-Projekte ableiten

Ziel: Der Referenzworkspace bleibt vollständig; die Workshops erhalten reduzierte, didaktisch passende Ausgangsstände. Jeder Workshop hat **ein festes Repository** (Entscheidung vom 12.12.2026; Repo-Name = `package.json`-Name = Ordnername nach dem Klonen):

| Kurs (Marker-Bezeichner) | Workshop-Repository |
| --- | --- |
| `react-basics` | `travel-planner-react-basics` |
| `react-advanced` | `travel-planner-react-advanced` |
| `vue-basics` | `travel-planner-vue-basics` |
| `vue-advanced` | `travel-planner-vue-advanced` |
| `next` | `travel-planner-next` |
| `nuxt` | `travel-planner-nuxt` |
| `storybook-react` | `travel-planner-storybook` |

Jedes dieser Repositories wird vor jedem Termin automatisch aus dem aktuellen Stand und den Markern neu erzeugt (Entscheidung vom 11.12.2026; ersetzt die datierten Repos wie `2026-11-15-vue-basic-workshop`).

> **Zeitpunkt:** Die Commit-Reihenfolge gibt die Roadmap vor; Basic/Advanced wird über Workshop-Marker getrennt. Scopes, Aufgaben, Aufgaben-Marker und alle übrigen Punkte folgen deshalb am Ende des jeweiligen Durchlaufs, wenn die App vollständig lauffähig ist.

- [ ] Funktionsumfang für Vue-Grundlagen festlegen — `docs(workshops): define Vue fundamentals scope`
- [ ] Funktionsumfang für Vue-Fortgeschrittene festlegen — `docs(workshops): define advanced Vue scope`
- [ ] Funktionsumfang für React-Grundlagen festlegen — `docs(workshops): define React fundamentals scope`
- [ ] Funktionsumfang für React-Fortgeschrittene festlegen — `docs(workshops): define advanced React scope`
- [ ] Funktionsumfang für Nuxt festlegen (ein einzelner Kurs-Scope, kein Basic/Advanced-Split — analog zum Next.js-Kurs) — `docs(workshops): define Nuxt workshop scope`
- [ ] Funktionsumfang für Next.js Fullstack festlegen — `docs(workshops): define Next.js fullstack scope`
- [ ] Funktionsumfang für den Storybook-Workshop festlegen (Basis: React Advanced plus Storybook) — `docs(workshops): define Storybook workshop scope`
- [ ] Cypress-Kernabläufe als eigenständige Schulungsaufgaben auswählen — `docs(workshops): define Cypress workshop scenarios`
- [ ] Aufgaben formulieren und Aufgaben-Marker mit Startern im fertigen Code setzen (siehe Aufgaben-Marker) — `chore(workshops): mark workshop exercises`
- [ ] Export-Skript `tools/export-workshop.mjs` schreiben (deterministisch, zuerst in der Sandbox testen): App aus dem aktuellen Stand kopieren, `project.json` durch eigene `package.json` mit Standard-Scripts ersetzen, nur tatsächlich genutzte Abhängigkeiten übernehmen, `tsconfig`/Vite-/Next-/Nuxt-/ESLint-Konfiguration von Nx-Bezügen lösen (`tsconfig.base.json`, `nxViteTsPaths()`, `@nx/*`-Plugins), `.gitignore`, `.env.example`, Mock-API bzw. DB-Setup und die Aufgabenblätter des Kurses (`labs/<kurs>/` → `labs/`) beilegen — `chore(tooling): add workshop export script`
- [ ] Storybook-Regel im Export-Skript: `.storybook/`, `*.stories.*`, `*.mdx`, Dateien mit `@workshop storybook-react` (z. B. `src/mocks/`), `public/mockServiceWorker.js`, `.env.example` sowie die Scripts, Nx-Targets, Pakete und `package.json`-Schlüssel aus `tools/workshop-files.json` nur im Kurs `storybook-react` behalten (Basis: `react-advanced`), in allen anderen Exporten entfernen — `feat(tooling): handle Storybook files on export`
- [ ] Workshop-Marker im Export-Skript verarbeiten: für den Ziel-Kurs die eigenen Blöcke aktivieren (Basic: einkommentieren) und die fremden Blöcke löschen, Dateien mit fremdem `@workshop`-Header löschen, ungenutzte Imports entfernen (`ts-morph` bzw. ESLint `--fix`), danach alle Marker entfernen; die übrigen TSDoc-Kommentare bleiben erhalten — `feat(tooling): resolve workshop markers on export`
- [x] Kapitel-Tags einführen (siehe Kapitel-Tags): `@chapter` in der `tsdoc.json` registrieren und zuerst die Dateien des Storybook-Workshops nach dessen Kapitelplan taggen — `docs(workshops): tag Storybook files with workshop chapters`
- [ ] Kapitelliste `tools/workshop-chapters.json` und Prüfskript (unbekannte Kennungen, Kapitel ohne Datei; `.ts`, `.tsx`, `.vue` und `.mdx` durchsuchen; als Nx-Target bzw. im Export-Skript) — `feat(tooling): validate workshop chapter tags`
- [ ] Flache Struktur für Basics-Exporte (React, Vue): Regeln in `tools/workshop-paths.json`, Dateien mit `ts-morph` verschieben (Imports werden automatisch angepasst), bei gleichnamigen Dateien abbrechen statt überschreiben, Ausnahmen pro Datei in derselben Konfiguration. Advanced-Exporte behalten die Feature-Ordner unverändert — `feat(tooling): flatten project structure for basics exports`

  | Referenzprojekt (Advanced) | Basics-Export |
  | --- | --- |
  | `features/*/pages/*` | `pages/` |
  | `features/*/components/*` | `components/` |
  | `shared/components/*` | `components/` |
  | `features/*/services/*` | `services/` |
  | `features/*/layouts/*` | `layouts/` |
  | `features/*/store/*` | entfällt (Datei-Header `@workshop <framework>-advanced`) |
  | `app/*` | `src/` bzw. `router/` |
- [ ] Workshop-Hinweis in jeden TSDoc-Datei-Header des Exports schreiben (im Referenzprojekt steht er nicht, weil Dateien zu mehreren Workshops gehören). Text aus der Zuordnung Kurs → Workshop-Name, kein Autor/keine E-Mail — `feat(tooling): add workshop reference to exported file headers`

  ```ts
  /**
   * DestinationCard – zeigt ein Reiseziel als Karte.
   *
   * @remarks
   * Die Aktionszeile wird über die Prop `actions` übergeben.
   *
   * @see Travel Planner · Workshop „React Basics“
   */
  ```
- [ ] Jeden Export und jeden Lösungs-Branch nach dem Auflösen der Marker bauen, typprüfen und testen — das fängt auskommentierten Basic-Code ab, der im Referenzprojekt nie kompiliert wird. Zusätzlich: Exporte außer `storybook-react` dürfen `storybook`, `msw` und `chromatic` nirgends mehr enthalten (Suche über Quelltext und `package.json`) — `feat(tooling): verify exported workshop builds`
- [ ] Aufgaben-Marker im Export-Skript verarbeiten: je Stand (`main`, `solution-<N>`) Lösung oder Starter einsetzen, Dateien mit `@exercise <kurs>/<nr>`-Header in Ständen unter `<nr>` weglassen, Teilaufgaben-Nummern (`03.1`) beim Vergleich berücksichtigen, Aufgaben fremder Kurse immer als Lösung übernehmen, danach alle Marker entfernen — `feat(tooling): resolve exercise markers on export`
- [ ] Claude-Code-Skill „Workshop bereitstellen“ anlegen: Export-Skript ausführen, `main` = Starter-Stand (alle Aufgaben als Starter), ein Branch `solution-<N>-<name>` je Aufgabe, jeden Branch bauen und testen, per `gh` ins feste Workshop-Repo pushen (Force-Push, da neu erzeugt), Termin-Tag setzen (z. B. `2027-01-20`), README aktualisieren — `docs(workshops): add workshop provisioning skill`
- [ ] Claude-Code-Skill „Dependencies aktualisieren“ anlegen (siehe Abschnitt „Vor jedem Workshop-Termin“) — `docs(workshops): add dependency update skill`
- [ ] Aufgabenstellungen und Akzeptanzkriterien formulieren — `docs(workshops): add exercises and acceptance criteria`
- [ ] Für abgeleitete Nuxt- und Next.js-Workshop-Repos je eine eigene, unabhängige Datenbank-Instanz aus dem gemeinsamen Schema bereitstellen (verhindert Dateninterferenz zwischen parallel laufenden Kursen) — `chore(workshops): provision separate database instances for Nuxt and Next.js workshops`

**Meilenstein:** Aus der Referenzanwendung können eigenständige Workshop-Repositories erstellt werden, ohne den Nx-Workspace zum Schulungsgegenstand zu machen.

## Vor jedem Workshop-Termin

Ablauf einige Tage vor dem Termin, ausgeführt über die beiden Claude-Code-Skills (optional als geplante Aufgabe auf Manuels Rechner):

1. **Dependencies aktualisieren** — nur im Referenz-Repo, nie in den Workshop-Repos:
   - `pnpm exec nx migrate latest` und Migrationen anwenden (Nx und Framework-Plugins inkl. Config-Anpassungen)
   - übrige Pakete mit `npx npm-check-updates` anheben — **Pins aus der `CLAUDE.md` ausnehmen**
   - Build, Lint, Typecheck und Tests aller betroffenen Apps; bei Breaking Changes Changelogs lesen und Code anpassen
   - eigener Commit mit kurzer Zusammenfassung der relevanten Änderungen (für den Workshop) — `chore(<projekt>): update dependencies`
2. **Workshop bereitstellen** — Export aus dem aktuellen Stand und den Markern, alle Lösungs-Branches bauen und testen, Force-Push ins feste Workshop-Repo, Termin-Tag setzen.
3. **README prüfen** — Termin, Setup-Schritte und der Hinweis **„Bitte das Repository zum Workshop frisch klonen“** (nach einem Force-Push passt ein alter Klon nicht mehr).
4. Nuxt/Next.js: eigene Datenbank-Instanz für den Termin bereitstellen bzw. zurücksetzen und seeden.

## Release-Meilensteine und Definition of Done

Durch die vertikale Arbeitsweise (siehe „Empfohlene Arbeitsweise“) durchläuft jedes Framework diese Versionsstufen einzeln und nacheinander in der Reihenfolge React → Next.js → Vue → Nuxt, statt dass alle vier Apps dieselbe Version gleichzeitig erreichen. Erst v1.0.0 von Nuxt markiert den Abschluss des gesamten Referenzworkspace.

| Version | Inhalt |
| --- | --- |
| `v0.1.0` | Workspace bzw. neue App, eigenständige Grundstruktur und eigenes Backend |
| `v0.2.0` | Destination-Übersicht, Suche, Filter und Sortierung |
| `v0.3.0` | Routing und Destination-Detailseiten |
| `v0.4.0` | Registrierung, Login und persönliche Wishlist |
| `v0.5.0` | Destination-CRUD und Formularvalidierung |
| `v0.6.0` | Reiseplanung |
| `v0.9.0` | Tests, Accessibility, Performance und CI |
| `v1.0.0` | Vollständige Referenzimplementierung und Workshop-Grundlage |

**Definition of Done je Entwicklungsschritt** — ein Roadmap-Punkt gilt als abgeschlossen, wenn: die Änderung lokal funktioniert; TypeScript keine neuen Fehler meldet; Linting für betroffene Projekte erfolgreich ist; bestehende Tests weiterhin laufen; neue Fachlogik angemessen getestet ist; die Oberfläche responsiv und per Tastatur bedienbar bleibt; die Commit-Message den tatsächlichen Inhalt beschreibt; und keine fremden oder unfertigen Änderungen im Commit enthalten sind.

## Empfohlene Arbeitsweise

Ab Phase 0 wird vertikal gearbeitet: ein Framework wird vollständig durch Phase 1–15 durchgezogen, bevor das nächste beginnt — in der Reihenfolge **React → Next.js → Vue → Nuxt** (Entscheidung vom 11.12.2026):

1. **Fachmodell einmal konzeptionell prüfen** (`docs/domain-model.md`): Modell gegen die Constraints aller vier Backends abgleichen (Mock-API bei React/Vue, echte DB-Migrationen bei Next.js/Nuxt), bevor die Umsetzung beginnt. Umgesetzt wird das Modell erst im jeweiligen Durchlauf (Phase 2).
2. **Commit-Reihenfolge = Roadmap-Reihenfolge.** Basic- und Advanced-Code entstehen gemischt und werden über Workshop-Marker getrennt. Scopes und Aufgaben werden am Ende des Durchlaufs festgelegt und als Aufgaben-Marker in den fertigen Code gesetzt.
3. **React** vollständig umsetzen (Advanced aktiv, Basic-Varianten als Marker-Blöcke), anschließend Workshop-Ableitung (React Basic und Advanced). Export-Skript und Bereitstellungs-Skill entstehen hier und werden in der Sandbox getestet.
4. **Next.js** vollständig umsetzen, inklusive Drizzle-Schema und Migrationen (Migrationshoheit), Workshop-Ableitung. React-Komponenten dienen als Vorlage.
5. **Vue** vollständig umsetzen wie React (Advanced aktiv, Basic-Varianten als Marker-Blöcke), Workshop-Ableitung (Vue Basic und Advanced). Claude Code übersetzt die React-Komponenten als Vorlage; geprüft werden die Vue-typischen Stellen (Composables statt Hooks, Pinia/Colada statt Redux Toolkit, Slots statt Children).
6. **Nuxt** vollständig umsetzen (spiegelt Schema und Tabellen von Next.js, keine eigenen Migrationen), Workshop-Ableitung. Vue-Komponenten dienen als Vorlage.
7. Erst nach Fertigstellung aller vier: die gleiche Cypress-Kernspezifikation aus Phase 12 abschließend gegen alle vier fertigen Apps ausführen.
8. Framework-Vergleich und Erkenntnisse aus allen vier Durchläufen final dokumentieren (Phase 14).

Die vier Anwendungen sollen fachlich denselben Zustand erreichen. Gemeinsamer Anwendungscode ist ausdrücklich nicht das Ziel: Typen, Schemas, Demodaten, Backend, Komponenten, Routing, Formulare, State Management und Datenladen bleiben innerhalb des jeweiligen Projekts. Der fachliche Gleichstand wird über Checklisten und E2E-Akzeptanzkriterien kontrolliert, nicht über geteilte Imports.

**Basic/Advanced-Kennzeichnung im Code (React, Vue):** Über Workshop-Marker im TSDoc-Format, siehe Abschnitt „Workshop-Marker“ unter der Commit-Konvention. Aktiver Code im Referenzprojekt ist immer die Advanced-Variante; das Export-Skript löst die Marker je Kurs auf.

**Meilensteine sind pro Framework zu lesen:** Die „Meilenstein:“-Sätze in den Phasen 1–15 („Alle vier Apps zeigen …“ o. ä.) werden durch die vertikale Arbeitsweise nacheinander erreicht — zuerst durch React, dann durch Next.js, dann durch Vue, zuletzt durch Nuxt —, nicht gleichzeitig von allen vier Apps.

## Offene Punkte und Entscheidungen

- [x] **Next.js-Backend:** Next.js erhält eine echte Datenbank (Neon/Postgres, Prisma und Drizzle parallel zum Vergleich (ausgeführt wird Drizzle), Migrationen, Server Actions, handgeschriebene Session-Auth) statt der json-server-Mock-API von Vue/React/Nuxt — Entscheidung vom 18.09.2026, um die Kurstiefe (Datenmodellierung, Migrationen) abzudecken. Betrifft Phase 1, 3, 8, 10 und 11.
- [x] **Nuxt-Scope:** Nuxt bleibt ein einzelner Kurs-Scope ohne Basic/Advanced-Split, analog zu Next.js — Entscheidung vom 18.09.2026.
- [x] **Pinia Colada:** War für Vue Advanced als Data-Fetching/Caching-Layer (`useQuery`/`useMutation`) vorgesehen, taucht in dieser Roadmap-Fassung nicht auf — noch zu bestätigen, ob es weiterhin Teil des Vue-Advanced-Kurses sein soll.

  **Bestätigt am 18.09.2026:** ja — `useQuery` für Destinations- und Wishlist-Abruf, `useMutation` für Login, Registrierung, AddDestinationToWishlist, Delete und Update. Betrifft Phase 1, 5, 8, 9 und 10.

  **Ergänzt am 18.12.2026:** `useQuery` für den Katalog zusätzlich in Basics als Aufgabe mit Lösung; Pinia-Stores gehören zu Advanced, in Basics wird die Sitzung im local- bzw. sessionStorage gehalten (siehe Kurszuordnung Vue).
- [ ] **`useMutation` in Vue Basics:** ob die einfachste Mutation (Login mit `mutateAsync`, `isLoading`, `error`, ohne Cache) zusätzlich in Basics gezeigt wird — offen gehalten am 18.12.2026.
- [x] **Nuxt-Datenbank:** Nuxt teilt sich ab sofort dieselbe Neon-Postgres-Datenbank mit Next.js; ORM: Drizzle. Die Drizzle-Objekte existieren dupliziert in beiden Projekten (kein gemeinsames Package) — Entscheidung vom 18.09.2026. Betrifft Phase 1, 3, 8, 11, 15. Bestätigt am 20.09.2026: travel-planner-next besitzt die Migrationen, travel-planner-nuxt bildet die Tabellen nur ab (gilt für den Referenz-Workspace; abgeleitete Workshop-Repos erhalten ohnehin je eine eigene DB-Instanz, siehe Phase 15). Next.js' Prisma-Alternative bleibt zusätzlich zum gemeinsamen Drizzle-Pfad bestehen: sowohl travel-planner-next als auch travel-planner-nuxt pflegen Prisma- und Drizzle-Objekte parallel als Vergleichsbeispiel, ausgeführt wird in beiden Projekten aber nur der Drizzle-Pfad. Ergänzung vom 19.12.2026: Beide Workshops erklären Drizzle und Prisma, die Teilnehmer entscheiden sich für eines; Nuxt bekommt dafür eine Kopie von Schema, Migrationen und Seed beider ORMs aus Next.js (siehe Phase 3, Nuxt-Sonderweg). Struktur beider Apps nach Framework-Konvention, ohne `features` (siehe Phase 1, „Eigenständige Projektstruktur“).
- [x] **Neustart in neuem Repository:** Neues Repo `travel-planner`, das bisherige wird als `travel-planner-sandbox` zur Testumgebung — Entscheidung vom 11.12.2026.
- [x] **Reihenfolge und Arbeitsweise:** Vertikal, eine App von A bis Z, Reihenfolge React → Next.js → Vue → Nuxt (ersetzt Vue → Nuxt → React → Next.js) — Entscheidung vom 11.12.2026.
- [x] **Workshop-Repositories:** Ein festes Repo pro Workshop, vor jedem Termin aus dem aktuellen Stand und den Markern neu erzeugt (Force-Push), Stand je Termin als Datums-Tag (ersetzt datierte Repos) — Entscheidung vom 11.12.2026. Betrifft Phase 15.
- [x] **Dependency-Updates:** Einige Tage vor jedem Workshop per Claude-Code-Skill, nur im Referenz-Repo; Workshop-Repos werden danach neu erzeugt; Pins aus der `CLAUDE.md` bleiben unangetastet — Entscheidung vom 11.12.2026.
- [x] **Basic/Advanced-Trennung:** Über Workshop-Marker (`@workshop-begin`/`@workshop-end`, Datei-Header `@workshop`) in derselben Datei, keine Varianten-Dateien, Commit-Reihenfolge folgt der Roadmap — Entscheidung vom 11.12.2026.
- [x] **Projektstruktur Basics/Advanced:** Das Referenzprojekt (React, Vue) nutzt die Feature-Ordner. **Advanced-Workshops starten immer direkt mit Feature-Ordnern** (der Umbau ist keine Aufgabe). **Basics-Workshops** erhalten die flache Struktur, die das Export-Skript nach festen Regeln aus `tools/workshop-paths.json` erzeugt — Entscheidung vom 12.12.2026.
- [x] **Workshop-Aufgaben:** Über Aufgaben-Marker (`@exercise-begin`/`@solution-start`/`@exercise-starter`) im fertigen Code statt über Git-Tags; Marker werden erst gesetzt, wenn eine App vollständig lauffähig ist — Entscheidung vom 11.12.2026.
- [x] **Storybook:** Storybook-Workshop basiert auf React Advanced, Storybook zunächst nur in `travel-planner-react` (ab Phase 4), eigenes Repo `travel-planner-storybook` — Entscheidung vom 11.12.2026.
- [x] **Kapitel-Tags:** Kapitel und Unterthema eines Workshops über `@chapter <kurs> <kapitel>/<unterthema>` im Datei-Header, stabile Kennungen in `tools/workshop-chapters.json` (entsteht mit dem Export-Skript) — Entscheidung vom 17.12.2026.
- [x] **KI-Integration:** Feature „KI-Vorschläge“ nur in Next.js und Nuxt, Google oder OpenAI über das AI SDK, dazu die Provider `mock` und `rules` ohne KI — Entscheidung vom 24.12.2026, siehe Phase 11a.
- [ ] **KI-Workshop:** Zuschnitt (eigener Workshop oder Modul in Next.js/Nuxt) — offen.
- [x] **Nuxt Modules und Layers:** lokales Modul `trip-calendar` (Kalender-Export) sowie Layer `ui` und `auth`, nur in Nuxt — Entscheidung vom 25.12.2026, siehe Phase 11b.
- [ ] **Storybook für Vue:** Ob der Storybook-Workshop zusätzlich mit Vue angeboten wird und Storybook damit auch in `travel-planner-vue` kommt — im Vue-Durchlauf entscheiden.
- [x] **Schreibrechte:** Katalog nur lesbar, keine Rollen; Anlegen, Bearbeiten und Löschen betreffen ausschließlich eigene Wishlist-Einträge (alle Projekte) — Entscheidung vom 14.12.2026.
- [x] **Stylesheets:** CSS statt SCSS in allen Apps (Tailwind 4 ist nicht für Sass ausgelegt) — Entscheidung vom 12.12.2026.
- [x] **Abhängigkeiten je App:** Laufzeit- und App-Pakete liegen in der `package.json` der jeweiligen App (`--filter`), im Root nur Workspace-Tooling (inkl. `nuxt` für `@nx/nuxt`) — Entscheidung vom 12.12.2026.
- [x] **Router-Versionen:** React nutzt `react-router` (aktuelle Hauptversion statt `react-router-dom@6` aus dem Generator), Vue nutzt Vue Router 5 — Entscheidung vom 12.12.2026.
