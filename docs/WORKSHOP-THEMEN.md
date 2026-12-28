# Workshop-Themen

Ideen und Vertiefungen, die beim Bau des Travel Planners entstanden sind. Umsetzbare Schritte stehen zusätzlich in der [ROADMAP](./ROADMAP.md); diese Datei sammelt den Hintergrund für Folien und Übungen.

## Ausgangslage: Barrel-Datei und Import-Kreis

Jeder Feature-Ordner hat eine Barrel-Datei `features/<feature>/index.ts` als öffentlichen Einstieg (Public API, Re-Exporte). Code außerhalb des Features importiert nur über `@/features/<feature>`; die Datei gehört nur zu Advanced (`@workshop react-advanced`).

Problem (13.12.2026): `store.ts` importierte den Reducer über die Barrel-Datei. Die Barrel-Datei exportiert auch die Seite, die Seite nutzt den Store → Import-Kreis, im Browser `ReferenceError: Cannot access 'destinationsReducer' before initialization`. Übergangslösung: `src/app/store.ts` importiert Slices direkt aus `store/<feature>.slice.ts`.

Die Reihenfolge der Exporte in der Barrel-Datei zu ändern (Store zuerst) funktioniert zwar, ist aber zerbrechlich: Ein sortierender Autofix (z. B. perfectionist) stellt den Fehler unbemerkt wieder her.

## React Advanced

### Routen statt Seiten exportieren, Seiten per `lazy` laden

- Die Barrel-Datei exportiert Routen-Objekte; React Router lädt die Seiten mit `lazy` erst beim Aufruf.
- Die Seite fällt aus dem Barrel → der Import-Kreis ist weg, dazu Code-Splitting pro Feature.
- Danach prüfen, ob der direkte Slice-Import in `src/app/store.ts` wieder über die Barrel-Datei laufen kann.
- ROADMAP: Phase 7, `refactor(react): lazy-load feature routes`.

### React Router: die drei Modi

Die Modi bauen aufeinander auf (https://reactrouter.com/start/modes):

- **Declarative Mode:** `<BrowserRouter>` mit `<Routes>`/`<Route>`, Navigation über `<Link>`, `useNavigate`, `useLocation`. Keine Loader, Actions oder Pending-States. Im Referenzprojekt als Alternative in `App.tsx`.
- **Data Mode (bevorzugt im React-Workshop):** Routen außerhalb der Komponenten mit `createBrowserRouter`, gerendert über `RouterProvider`. Zusätzlich `loader`, `action`, Pending-States und `useFetcher`. Im Referenzprojekt aktiv (`src/app/router.tsx`).
- **Framework Mode (Thema für React Advanced):** Vite-Plugin `@react-router/dev` mit Routen-Datei (`routes.ts` mit `index()`/`route()`), Route-Module mit `loader` und typisiertem `loaderData` (`./+types/...`), typsicheres `href`, automatisches Code-Splitting, wahlweise SPA, SSR oder statisches Rendering. Gut als Vergleich zu Next.js und Nuxt. Nicht im Referenzprojekt (anderes Build-Setup), sondern als eigene Demo bzw. eigener Abschnitt im Advanced-Workshop.

### Geschützte Routen: Komponente oder Loader

- **Im Referenzprojekt:** `ProtectedRoutes` (`features/auth/components/ProtectedRoutes.tsx`) als pfadlose Layout-Route. Ohne Sitzung `<Navigate to="/login" replace state={{ from }} />`, sonst `<Outlet />`. Funktioniert im Data und im Declarative Mode; nach dem Login führt `state.from` zurück zur ursprünglichen Seite.
- **Vergleich im Data Mode:** Prüfung per `loader` an der geschützten Route, `throw redirect('/login?from=…')` ohne Sitzung. Der Loader läuft vor dem Rendern und vor dem Laden der Seitendaten, die Seite wird also gar nicht erst angezeigt.
- **Haken am Loader:** Er liegt außerhalb von React und muss den Store direkt lesen (`store.getState()` bzw. Selektor), im Declarative Mode gibt es keine Loader. In React Router 7+ alternativ als `middleware` für mehrere Routen auf einmal.
- **Wichtig für beide:** Clientseitiger Schutz ist nur Komfort. Die eigentliche Sicherheit liefert der Server (json-server-auth prüft das Token bei `/wishlist`).

### Slices selbst registrieren lassen (Redux Toolkit 2)

- Der Store kennt die Features nicht mehr: `combineSlices` im Store, jeder Slice hängt sich per `.inject()` selbst ein.
- Die Abhängigkeit ist umgedreht (Feature → Store statt Store → Feature), dadurch entsteht kein Import-Kreis.
- Sinnvoll ab dem zweiten Slice (Auth); für Einsteiger eher abstrakt, daher nur Advanced.
- ROADMAP: Phase 8, `refactor(react): inject feature slices into store`.

### Slices reagieren auf Ereignisse anderer Features (Abschnitt „State-Management mit Redux“)

**Ausgangslage:** Beim Abmelden muss sich die Wishlist zurücksetzen, sonst sieht der nächste Benutzer am selben Rechner fremde Einträge. Der erste Stand importierte dafür die Action `loggedOut` direkt aus dem Auth-Feature:

```ts
// features/wishlist/store/wishlist.slice.ts
import { loggedOut } from '@/features/auth';

builder.addCase(loggedOut, () => initialState);
```

Das funktioniert, widerspricht aber dem Ziel der Feature-Ordner: Die Wishlist hängt jetzt vom Auth-Feature ab. Drei Wege, das zu lösen:

#### 1. Action-Type als String

`builder.addCase` akzeptiert statt eines Action Creators auch den Type als String (siehe https://redux.js.org/toolkit/api/createReducer#usage-with-the-builder-callback-notation).

```ts
builder.addCase('auth/loggedOut', () => initialState);
```

- Kein Import mehr zwischen den Features.
- Die Kopplung ist aber nur versteckt: Wird der Reducer `loggedOut` umbenannt oder der Slice-Name geändert, setzt sich die Wishlist still nicht mehr zurück – kein Typfehler, kein Laufzeitfehler.
- Ohne Action Creator gibt es keine Typinformation zur Payload. Bei `loggedOut` ohne Payload unkritisch, bei Actions mit Daten ein echter Nachteil.

#### 2. Gemeinsame App-Action an neutraler Stelle (im Referenzprojekt umgesetzt)

```ts
// src/app/actions.ts
export const sessionEnded = createAction('app/sessionEnded');

// features/auth/store/auth.slice.ts
builder.addCase(sessionEnded, (state) => {
  state.session = null;
});

export function logoutUser() {
  return (dispatch: AppDispatch) => {
    clearSession();
    dispatch(sessionEnded());
  };
}

// features/wishlist/store/wishlist.slice.ts
builder.addCase(sessionEnded, () => initialState);
```

- Beide Features hängen nur von `src/app` ab, nicht voneinander – `src/app` ist die gemeinsame Schicht (Store, Router, Layouts, App-Actions).
- Typsicher; ein Umbenennen fällt sofort als Typfehler auf.
- Der Name beschreibt ein Ereignis der App („Sitzung beendet“), nicht einen Reducer des Auth-Slices. Passt auch, wenn die Sitzung später automatisch abläuft.
- Weitere benutzerbezogene Slices (z. B. Trips) reagieren einfach mit einem weiteren `addCase(sessionEnded, …)`.

#### 3. Matcher

```ts
builder.addMatcher(
  (action) => action.type === 'auth/loggedOut' || action.type === 'app/sessionEnded',
  () => initialState,
);
```

- Prüft Actions über eine eigene Funktion statt nur über den exakten Type; sinnvoll, wenn **mehrere** Actions denselben Reset auslösen sollen (z. B. Abmelden und Token abgelaufen).
- Bei nur einer Action im Grunde Variante 1 mit mehr Schreibarbeit, ebenfalls ohne Typprüfung des Strings.
- Reihenfolge: `addMatcher` muss nach allen `addCase`-Aufrufen stehen; passen mehrere Matcher, laufen alle nacheinander.

**Merksatz für den Workshop:** Features kommunizieren über Ereignisse der App, nicht über die Interna anderer Features. Im Referenzprojekt stehen Ausgangslage und String-Variante auskommentiert im Wishlist-Slice, damit alle drei Stände gezeigt werden können.

### Modals: natives `<dialog>`, `createPortal` und Modal als Route

**Im Referenzprojekt:** `components/Modal.tsx` nutzt das native `<dialog>` mit `showModal()`. Der Browser übernimmt Fokusfalle, Escape, das Sperren des Hintergrunds (für Tastatur und Screenreader) und das Stapeln im Top Layer – Dinge, die ein selbstgebautes `div`-Modal oft falsch macht. Geöffnet wird „Ziel hinzufügen“ über den Header.

**`createPortal` (React Advanced):**

```tsx
import { createPortal } from 'react-dom';

const dialog = <dialog ref={dialogRef}>…</dialog>;

// Basics: Dialog dort rendern, wo die Komponente steht
// return dialog;

// Advanced: direkt in <body> rendern
return createPortal(dialog, document.body);
```

- Der Dialog hängt im DOM unter `<body>` statt im Header; CSS der Eltern (z. B. `overflow: hidden`, `transform`, `z-index`) wirkt nicht mehr.
- Im **React-Baum** bleibt der Dialog dort, wo er gerendert wird: Context (Store, Router) funktioniert, und Events blubbern über React-Eltern, nicht über DOM-Eltern – ein Klick im Dialog erreicht `onClick` am Header-Container, obwohl der Dialog im DOM gar nicht darin liegt. Guter Moment für eine Live-Demo.
- Mit `showModal()` ist ein Portal fürs Stapeln eigentlich nicht nötig (Top Layer). Unverzichtbar ist es bei Tooltips, Popovern und Dropdowns ohne `<dialog>` oder in Containern mit `overflow: hidden`.
- Tests: Inhalte im Portal liegen außerhalb des Story-/Test-Containers; in Storybook-Play-Funktionen daher über `screen` statt `canvas` suchen (siehe `Modal.stories.tsx`).

**Modal als Route (Vergleich):** Statt Zustand per `useState` bekommt das Formular eine eigene URL (`/wishlist/new`). Beim Öffnen merkt sich der Link die aktuelle Seite:

```tsx
<Link to="/wishlist/new" state={{ backgroundLocation: location }}>+ Ziel hinzufügen</Link>
```

Der Router rendert die Seiten dann mit `backgroundLocation` und zusätzlich die Modal-Route darüber. Vorteile: teilbare URL, „Zurück“ im Browser schließt das Modal, ein Reload zeigt das Formular als eigene Seite. Nachteil: deutlich mehr Router-Logik (zwei `<Routes>` bzw. Layout-Routen mit Bedingung) – daher nur als Vergleich im Advanced-Workshop.

### `PATCH` oder `PUT`: geleerte Felder beim Bearbeiten

**Beobachtung:** Im Bearbeiten-Formular wird die optionale Höchstdauer gelöscht, gespeichert – und nach einem Reload steht der alte Wert wieder da. Am Formular sieht alles richtig aus, der Fehler zeigt sich erst in den Daten.

**Ursache:** Ein geleertes optionales Feld ist im Formularwert `undefined`. `JSON.stringify` lässt `undefined` weg, das Feld wird also gar nicht gesendet:

```ts
JSON.stringify({ price: 999, durationMax: undefined }); // '{"price":999}'
```

- `PATCH /wishlist/42` ändert nur die gesendeten Felder → `durationMax` bleibt auf dem Server unverändert.
- `PUT /wishlist/42` ersetzt den ganzen Eintrag → was nicht gesendet wird, ist danach weg.

**Lösung im Referenzprojekt:** Bearbeiten per `PUT` mit dem vollständigen Eintrag (`replaceWishlistEntry({ ...entry, ...values })`); json-server-auth verlangt dabei ohnehin die `userId` im Body. `updateWishlistEntry` (`PATCH`) bleibt für echte Teil-Änderungen, z. B. „nur den Preis anpassen“.

**Alternativen zum Besprechen:**

- Bei `PATCH` das Feld ausdrücklich auf `null` setzen – dann muss das Schema `nullable()` erlauben und die App überall mit `null` statt `undefined` rechnen.
- JSON Merge Patch (RFC 7386): `null` bedeutet dort „Feld entfernen“ – sauber, aber der Server muss es unterstützen (json-server tut das nicht).

**Merksatz:** `PATCH` = „ändere diese Felder“, `PUT` = „so sieht der Datensatz jetzt aus“. Wer ein Formular mit optionalen Feldern speichert, muss entscheiden, was ein leeres Feld bedeuten soll.

**Ort im Code:** `wishlist.service.ts` (`replaceWishlistEntry`), Test in `wishlist.slice.spec.ts` („entfernt eine geleerte Höchstdauer“).

### Randnotiz: Link oder Button mit `onOpen`

Vermutlich kein eigenes Workshop-Thema, eher Hintergrund für Rückfragen. Im Referenzprojekt war der Kartentitel zuerst ein Button mit `onOpen`, der per `navigate()` zur Detailseite führte (14.12.2026 auf Link umgestellt).

- **Link** (`<Link to>`): richtige Semantik für Navigation – Mittelklick, „In neuem Tab öffnen“, Link kopieren, Screenreader sagt „Link“. Dafür hängt die Komponente von React Router ab (Tests und Storys brauchen einen `MemoryRouter`).
- **Button mit `onOpen`**: reine Anzeige-Komponente ohne Router, die Seite entscheidet über die Navigation. Passt für Aktionen (Dialog öffnen, auswählen), nicht für Seitenwechsel.
- Faustregel: Führt der Klick zu einer anderen Adresse, ist es ein Link; ändert er etwas auf der Seite, ein Button.
- Aufgefallen ist es durch den E2E-Test: Eigene Wishlist-Einträge hatten einen klickbaren Titel, der nichts tat. Lösung: `DestinationList` bekommt `getLink(entry)`; liefert es `undefined`, bleibt der Titel Text.

**Ort im Code:** `components/DestinationCard.tsx` (`to`, frühere `onOpen`-Variante auskommentiert), `features/destinations/components/DestinationList.tsx` (`getLink`).

## Vue Advanced

### `<Teleport>`: Inhalte an anderer Stelle im DOM rendern

**Im Referenzprojekt:** `components/Modal.vue` nutzt wie in React das native `<dialog>` mit `showModal()`. In Advanced rendert `<Teleport to="body">` den Dialog direkt in `<body>` – das Gegenstück zu `createPortal` (siehe „Modals: natives `<dialog>`, `createPortal` und Modal als Route“ bei React Advanced).

```vue
<!-- Basics: Dialog dort rendern, wo die Komponente steht -->
<dialog ref="dialog">…</dialog>

<!-- Advanced: direkt in <body> rendern -->
<Teleport to="body">
  <dialog ref="dialog">…</dialog>
</Teleport>
```

- Eingebaute Komponente, kein Import nötig. `to` nimmt einen CSS-Selektor oder ein Element; das Ziel muss beim Einhängen schon im DOM stehen (sonst `defer` ab Vue 3.5 oder ein Ziel außerhalb der App wie `#modals` in der `index.html`).
- Im **Komponentenbaum** bleibt der Inhalt, wo er steht: Props, Emits, Slots und `provide/inject` (Pinia, Router) funktionieren wie gewohnt.
- **Unterschied zu React:** DOM-Ereignisse blubbern über die DOM-Eltern, also `<body>` – ein `@click` am Header erreicht ein Klick im Dialog nicht. Bei `createPortal` laufen Events dagegen über die React-Eltern. Gute Live-Demo im Vergleich der beiden Kurse.
- `:disabled="true"` rendert den Inhalt wieder an Ort und Stelle, z. B. auf kleinen Bildschirmen oder in Tests; mehrere Teleports ins selbe Ziel werden in Reihenfolge angehängt.
- Mit `showModal()` ist Teleport fürs Stapeln eigentlich nicht nötig (Top Layer). Unverzichtbar wird es bei Tooltips, Popovern und Dropdowns ohne `<dialog>` oder in Containern mit `overflow: hidden`.
- Tests: Der Inhalt liegt außerhalb des Wrappers von `mount()`; `wrapper.find()` findet ihn nicht. Über `document.body` suchen oder `global: { stubs: { teleport: true } }` setzen.

**Ort im Code:** `components/Modal.vue` (Basics-Variante als Kommentar im Template).

## Next.js und Nuxt

Themen aus dem Aufbau der Datenbank-Schicht (19.12.2026). Umgesetzt zuerst in Next.js; Nuxt bekommt Kopien von Schema, Migrationen und Seed (siehe ROADMAP, Phase 3). Gute Vergleichsstellen zwischen beiden Workshops.

### Ein Schema, zwei ORMs: Drizzle und Prisma auf denselben Tabellen

Beide Workshops erklären Drizzle und Prisma, die Teilnehmer wählen eines. Im Referenzprojekt beschreiben beide ORMs dieselben Tabellen.

- **Nur eines migriert.** Würden beide ihre Migrationen auf dieselbe Datenbank anwenden, wollten beide die Tabellen anlegen. Im Referenzprojekt migriert Drizzle (`pnpm next:db:migrate`); Prisma bekommt seine Migration nur als SQL-Datei:

  ```bash
  pnpm exec prisma migrate diff --from-empty --to-schema src/db/prisma/schema.prisma --script --output src/db/prisma/migrations/0_init/migration.sql
  ```

  Ausgeführt wird sie nur auf einer frischen Datenbank (`prisma migrate deploy`), z. B. im Workshop, wenn jemand Prisma wählt.
- **Gleiche Spalten prüfen:** Die beiden `init`-Migrationen müssen dieselben Tabellen und Spalten erzeugen; nur die Namen der Constraints unterscheiden sich. Ein Prisma-Seed gegen die von Drizzle angelegten Tabellen ist der schnellste Gegentest.
- **Vergleich für die Folie:** Drizzle beschreibt Tabellen in TypeScript (`pgTable`), Prisma in einer eigenen Sprache (`schema.prisma`) mit erzeugtem Client (`prisma generate`). Drizzle-Abfragen sehen aus wie SQL, Prisma-Abfragen wie Objekte (`findMany({ where })`).

**Ort im Code:** `src/db/drizzle/schemas/`, `src/db/prisma/schema.prisma`, `drizzle.config.ts`, `prisma.config.ts`.

### snake_case in der Datenbank, camelCase im Code

In Postgres sind Spaltennamen üblicherweise klein mit Unterstrich (`user_id`); camelCase-Spalten müsste man in SQL immer in Anführungszeichen setzen (`"userId"`). Im TypeScript-Code soll es trotzdem `userId` heißen.

- **Drizzle:** `casing: 'snake_case'` – an **zwei** Stellen, im Client (`drizzle({ …, casing })`) und in `drizzle.config.ts`. Fehlt es an einer, passen Abfragen und Migrationen nicht zusammen.
- **Prisma:** je Feld `@map("user_id")`, je Modell `@@map("wishlist")` für den Tabellennamen.

### Gepoolte und direkte Verbindung (Neon)

- `DATABASE_URL`: gepoolte Verbindung (Host mit `-pooler`) für die App – viele kurze Anfragen, wenige echte Verbindungen.
- `DIRECT_URL`: direkte Verbindung für Migrationen (`drizzle-kit`, `prisma migrate`), weil diese Sitzungs-Features brauchen, die über den Pooler nicht zuverlässig funktionieren.
- Lokal mit Docker sind beide gleich.
- **Kaltstart:** Neon fährt die Datenbank nach einigen Minuten ohne Anfragen herunter; die erste Anfrage danach dauert spürbar. `connect_timeout` im Connection-String hochsetzen, sonst wirkt die App im Live-Coding kaputt.

**Ort im Code:** `apps/travel-planner-next/.env.example`.

### Ein Treiber reicht: `pg` für lokal und Neon

Neon bietet einen eigenen HTTP/WebSocket-Treiber (`@neondatabase/serverless`). Der ist nur für Edge-Runtimes nötig, in denen keine TCP-Verbindungen möglich sind. Server Components, Server Actions und Nuxt-Server-Routen laufen in Node.js – dort verbindet sich der normale Treiber `pg` mit der lokalen Docker-Postgres **und** mit Neon (`sslmode=require`). Eine Weiche zwischen zwei Treibern entfällt. Prisma nutzt dafür `@prisma/adapter-pg`.

### `server-only`: Datenbank-Code nie im Browser

`import 'server-only'` in `client.ts` und den Services lässt den Build abbrechen, sobald die Datei in Client-Code landet – statt Zugangsdaten an den Browser zu schicken.

- **Installation:** Next.js behandelt den Import selbst, TypeScript kennt ihn aber nicht („Cannot find module 'server-only'“). Deshalb das Paket trotzdem installieren.
- **Falle:** Außerhalb von Next.js (Seed-Skript, Tests mit Node) löst derselbe Import absichtlich einen Fehler aus. Die Seeds bauen deshalb eine eigene Verbindung auf, statt `client.ts` zu importieren.
- **Nuxt:** nicht nötig – alles unter `server/` ist automatisch nur auf dem Server.

### Datenbank-Client: über Hot Reloads speichern, erst beim ersten Aufruf verbinden

- Im Entwicklungsmodus lädt Next.js Module bei jeder Änderung neu. Ein neuer Client je Reload erzeugt jedes Mal einen neuen Verbindungspool, bis die Datenbank keine Verbindungen mehr annimmt. Lösung: Client auf `globalThis` speichern.
- `db` als Konstante (wie auf den Folien), ohne `throw` beim Import: Der Pool von `pg` verbindet sich erst bei der ersten Abfrage, `next build` läuft also auch ohne `DATABASE_URL`. Fehlt die Adresse zur Laufzeit, meldet `pg` `ECONNREFUSED` (Standardwert `localhost:5432`). Bis 28.12.2026 war es die Funktion `db()`.

**Ort im Code:** `src/db/drizzle/client.ts`, `src/db/prisma/client.ts`.

### Seeds, die man beliebig oft ausführen kann

- **Upsert statt Insert:** vorhandene Reiseziele anhand der `id` aktualisieren (Drizzle `onConflictDoUpdate`, Prisma `upsert`). Ein zweiter Lauf erzeugt keine Duplikate.
- **Feste IDs:** Die IDs bleiben die aus der Mock-API, weil `details.similarDestinationIds` darauf verweist.
- **Zähler nachziehen:** Wer IDs selbst setzt, muss den Zähler der Tabelle danach auf die höchste ID stellen, sonst scheitert das nächste normale Insert mit „duplicate key“:

  ```sql
  SELECT setval(pg_get_serial_sequence('destinations', 'id'), (SELECT MAX(id) FROM destinations));
  ```

- **Optionale Felder ausdrücklich leeren** (`durationMax ?? null`), sonst bliebe beim Aktualisieren ein alter Wert stehen.
- **Daten prüfen:** vor dem Einspielen mit demselben Zod-Schema wie in der App.

**Ort im Code:** `src/db/seed/destinations.json`, `src/db/drizzle/seed.ts`, `src/db/prisma/seed.ts`.

### Route Groups in beiden Frameworks

Gleiche Ordner in beiden Apps: `(auth)` für Login und Registrierung, `(main)` mit Header, darin `(protected)` für die Wishlist. Die Klammern ändern die URL nicht.

- **Next.js:** `(auth)` und `(main)` haben ein eigenes `layout.tsx`; `(protected)` gruppiert nur und hat kein Layout. `proxy.ts` (früher `middleware.ts`) prüft optimistisch das Sitzungs-Cookie und leitet sonst zum Login, die verbindliche Prüfung macht `verifySession` (Name aus der Next.js-Doku) in jeder Seite und Server Action. Ein Layout eignet sich nicht für Auth-Prüfungen, weil es bei der Navigation innerhalb der Gruppe nicht neu rendert.
- **Nuxt (ab 3.13):** Eine Gruppe hat kein eigenes Layout. Login und Registrierung wählen `definePageMeta({ layout: 'auth' })`; eine globale Middleware schützt alle Seiten, deren `to.meta.groups` `protected` enthält.
- **Merksatz:** Die Prüfung im Layout bzw. in der Middleware ist Komfort – abgesichert wird immer zusätzlich im Server Action bzw. in der Server-Route.

### TypeScript-Fallen im Editor

- **„Cannot find name 'describe'“ in Spec-Dateien:** Die Tests laufen, nur der Editor meldet Fehler. Ursache: Die `tsconfig.json` von Next.js ist die App-Konfiguration und schließt `*.spec.ts` aus; die Vitest-Typen stehen in `tsconfig.spec.json`, auf die nichts verweist. Lösung: `tsconfig.json` verweist auf `tsconfig.spec.json` (`references`), der Rückverweis entfällt (sonst Kreis, TS6202).
- **TS6307 bei JSON-Importen:** In Projekten mit `composite` muss jede importierte JSON-Datei im `include` stehen. Die Seeds lesen `destinations.json` deshalb mit `readFileSync` und prüfen sie mit Zod – das ist ohnehin sauberer, weil die Daten von außen kommen.

## Ideen für Erweiterungen

### Eigene Ziele mit KI anreichern

Eigene Wishlist-Einträge (über „+ Ziel hinzufügen“) haben nur die Felder der Karte, aber keine `details` (Flugzeit, Sprache, beste Reisemonate, Kosten, Koordinaten, Highlights) – Entscheidung vom 14.12.2026. Eine KI könnte diese Details aus Titel und Land vorschlagen:

- Button „Details mit KI ergänzen“ am eigenen Eintrag; die KI liefert ein Objekt passend zu `destinationDetailsSchema`.
- Die Antwort wird mit Zod geprüft, bevor sie gespeichert wird (KI-Antworten sind nicht verlässlich strukturiert) – Structured Output / JSON-Schema aus dem Zod-Schema erzeugen (`z.toJSONSchema`).
- Der Benutzer sieht den Vorschlag und bestätigt ihn, statt dass er automatisch übernommen wird; Werte wie Kosten als „Schätzung“ kennzeichnen.
- Den API-Schlüssel nie im Browser: Aufruf über einen Server (Nuxt-Server-Route bzw. Next.js Server Action / Route Handler); in React und Vue bräuchte es dafür ein eigenes kleines Backend.
- Passt daher eher zu Nuxt und Next.js oder als eigenes Workshop-Modul „KI in Web-Apps“; mit eigenen Einträgen bekäme der Eintrag danach auch eine Detailseite.

## Nx-Workshop

### Nx-Bibliotheken pro Feature

- Jedes Feature wird eine eigene Nx-Library mit `index.ts` als Public API.
- `@nx/enforce-module-boundaries` prüft die Grenzen über Tags (z. B. `type:feature`, `type:data-access`, `scope:destinations`).
- Echte Modulgrenzen statt Konvention; Verstöße meldet ESLint.
- Für den Travel Planner selbst zu viel und gegen die Entscheidung „Apps teilen keinen Code“ – daher nur als Thema im Nx-Workshop, nicht im Referenzprojekt.

## Cypress-Workshop

### Testing Library für Cypress

Die E2E-Specs im Referenzprojekt finden Elemente bewusst nur mit Cypress-Bordmitteln (`cy.contains`, Attribut-Selektoren wie `[aria-label="Lissabon löschen"]`) – Entscheidung vom 14.12.2026, keine zusätzliche Abhängigkeit. Als Workshop-Thema lohnt der Vergleich mit `@testing-library/cypress`:

- Gleiche Abfragen wie in den Komponententests mit der React Testing Library: `cy.findByRole('button', { name: 'Lissabon löschen' })`, `cy.findByLabelText('E-Mail')`.
- Sucht wie Nutzer und Screenreader (Rolle und zugänglicher Name) statt über CSS-Struktur; fehlende Labels fallen dadurch früh auf.
- Einrichtung: Paket installieren, `import '@testing-library/cypress/add-commands'` in `support/e2e.ts`, Typen über `"types": ["cypress", "@testing-library/cypress"]`.
- Gegenüberstellung im Workshop: dieselbe Spec einmal mit Bordmitteln, einmal mit Testing Library; dazu `data-testid` als dritte Variante und wann sie sinnvoll ist (Elemente ohne sichtbaren Text oder Rolle).

**Ort im Code:** `apps/travel-planner-react-e2e/src/support/commands.ts` und `app.po.ts` (Bordmittel-Variante).

### Komponententests: Testing Library, Storybook oder Cypress

Dieselbe Komponente lässt sich auf drei Wegen testen – im Referenzprojekt sind die ersten beiden umgesetzt, Cypress-Komponententests folgen später (ROADMAP Phase 12):

| | React Testing Library (Vitest) | Storybook-Play-Tests | Cypress-Komponententests |
| --- | --- | --- | --- |
| Umgebung | jsdom (simuliert) | echter Browser | echter Browser |
| Stärke | sehr schnell, läuft überall | Test ist zugleich Dokumentation | gleiche Befehle wie E2E, Zeitreise-Debugging im Runner |
| Grenze | fehlende Browser-APIs nachbauen (z. B. `showModal` in `test-setup.ts`) | an Storys gebunden | langsamer, eigene Konfiguration |

- Einrichtung: `component: { devServer: { framework: 'react', bundler: 'vite' } }` in der Cypress-Config, eigene Support-Datei mit `cy.mount`; Nx legt das Target `component-test` an (in `nx.json` schon vorgesehen).
- Gute Kandidaten: `DestinationFilters`, `EditDeleteActions`, `Modal` (natives `<dialog>` ohne Polyfill).

### Was erst der E2E-Test findet: Abmelden auf geschützten Seiten

Beispiel aus dem Referenzprojekt (14.12.2026): Abmelden auf `/wishlist` landete auf dem Login statt im Katalog. Komponententests von `UserMenu` und `ProtectedRoutes` sehen das nicht, weil jede Komponente für sich korrekt ist; erst `auth.cy.ts` und `wishlist.cy.ts` mit echten Routen haben den Fehler gezeigt.

Lösungsversuche in der Reihenfolge, wie sie im Projekt passiert sind – gut als Diskussion im Workshop:

1. **Erst abmelden, dann navigieren** (Ausgangsstand): Das Abmelden ist ein synchrones Redux-Update, `ProtectedRoutes` rendert sofort neu und leitet per `<Navigate>` zum Login.
2. **Erst navigieren, dann abmelden**, auch mit `navigate('/destinations', { flushSync: true })` (wirkt nur mit `RouterProvider` aus `react-router/dom`): im Browser nachgestellt, trotzdem ruft das `<Navigate>` aus `ProtectedRoutes` danach `/login` auf. Die Reihenfolge von Router- und Store-Updates lässt sich so nicht verlässlich steuern.
3. **Abmelden als eigene Route `/logout`** (Lösung): „Abmelden“ navigiert nur zu `/logout`. Die Route liegt außerhalb von `ProtectedRoutes`; `LogoutPage` meldet im `useEffect` ab und rendert `<Navigate to="/destinations" replace />`. Ist `/logout` gerendert, ist die geschützte Seite sicher verlassen.

- Merksatz: Komponententests prüfen Bausteine, E2E-Tests das Zusammenspiel – Abhängigkeiten zwischen State und Routing fallen erst im Ganzen auf.
- Ausblick Framework Mode: Abmelden als Route mit `action` (Formular mit `method="post"`), Weiterleitung per `redirect()`.
- Nebenbefund beim Debuggen: Vite und Tailwind beobachteten `mock-api/data.json`; jeder Schreibzugriff der Mock-API löste CSS-Updates bzw. Neuladen im Browser aus und machte die Tests zusätzlich unzuverlässig (`server.watch.ignored`, `@source not`).

**Ort im Code:** `features/auth/pages/LogoutPage.tsx`, Route in `features/auth/routes.tsx` (Declarative Mode: `app/App.tsx`), `UserMenu.tsx` (`handleLogout`, frühere Varianten auskommentiert). Tests: `auth.cy.ts` („beendet die Sitzung über das Konto-Menü“), `wishlist.cy.ts` („zeigt nach einem Benutzerwechsel nur die eigene Wishlist“).

## Storybook-Workshop

### MSW: Seiten mit echten Datenabrufen in Storybook

Seiten wie `DestinationsPage` laden ihre Daten selbst (Redux-Thunk, axios) und lassen sich nicht über Props füttern. Mit `msw-storybook-addon` beantwortet ein Service Worker die Anfragen im Browser – die Seite bleibt unverändert (17.12.2026):

- Einrichtung: `msw` und `msw-storybook-addon` installieren, `msw init public --save` erzeugt `public/mockServiceWorker.js`; in CSF Next reicht `addonMsw()` in `definePreview` (eigener Worker mit `onUnhandledRequest: 'bypass'`, damit Bilder und andere Anfragen ohne Handler durchgehen).
- Handler je Story im `beforeEach` über `msw.use(...)` statt `parameters.msw` (in v3 des Addons für CSF Next nicht mehr unterstützt). Standard-Handler im `meta.beforeEach`, Stories überschreiben ihn (Fehler mit `{ once: true }`, Ladezustand mit `delay('infinite')`).
- URLs aus `API_BASE_URL` und `API_ENDPOINTS` zusammensetzen, damit Handler und App nicht auseinanderlaufen.
- Mock-Daten als eigene Datei (`src/mocks/`), nicht aus `mock-api/data.json` importieren: Dort stehen zur Laufzeit Benutzerkonten, die in keinen Storybook-Build (Chromatic) gehören.
- Versionen prüfen: `msw-storybook-addon` 3.0.4 setzt `msw@^2` voraus; das zunächst installierte MSW 3 passte nicht dazu.

**Fallstrick Docs-Seite:** Auf der Autodocs-Seite laufen alle Stories inline im selben Fenster und teilen sich damit **einen** MSW-Worker. Die Handler der Stories überschreiben sich gegenseitig – im Referenzprojekt galt die endlose Antwort aus `Loading` plötzlich für alle Stories: erst „Wird geladen …“, nach dem axios-Timeout „Der Server antwortet nicht“, dazu zitterte die Seite, weil sich die Stories ständig neu aufbauten. In der Canvas-Ansicht (eine Story pro Fenster) war alles in Ordnung.

- Lösung: `parameters.docs.story.inline: false` (mit `height`) – jede Story bekommt auf der Docs-Seite ein eigenes iframe und damit einen eigenen Worker.
- Alternative: solche Stories mit `tags: ['!autodocs']` aus der Docs-Seite nehmen.
- Gut als Live-Demo: erst inline zeigen, Fehler erklären, dann umstellen.

**Weitere Stolpersteine aus dem Referenzprojekt:**

- **Ladezustand nicht über `delay('infinite')`, wenn der HTTP-Client einen Timeout hat:** Der `apiClient` bricht nach 10 Sekunden ab, danach zeigt die Seite „Der Server antwortet nicht“ – die Story „Loading“ kippte so in einen Fehler. Lösung: Startzustand des Stores vorbelegen (`status: 'loading'`, die Seite startet dann keinen Abruf). Die nie beantwortete Anfrage eignet sich dafür als eigene Timeout-Demo.
- **`{ once: true }` ist auf der Docs-Seite unzuverlässig:** Wird die Story dort mehrfach gerendert, bekommt schon der zweite Abruf die Daten. Fehler-Handler lieber dauerhaft setzen und den Erfolgs-Handler erst in der Play-Funktion per `msw.use(...)` davorsetzen (der `msw`-Kontext steht auch in `play` zur Verfügung).
- **Docs-iframes führen die Play-Funktion aus:** Mit `docs.story.inline: false` zeigt die Docs-Seite den Zustand *nach* der Play-Funktion. Eine Story, die erst einen Fehler zeigt und dann „Erneut versuchen“ klickt, erscheint dort mit den geladenen Daten. Deshalb zwei Stories: `ServerError` (nur der Fehler) und `RetryAfterError` (Fehler → Klick → Daten).

**Ort im Code:** `apps/travel-planner-react/.storybook/preview.ts` (`addonMsw`), `src/mocks/handlers.ts`, `src/mocks/destinations.ts`, `src/features/destinations/pages/DestinationsPage.stories.tsx`.

### Escape und andere Standardaktionen in Interaktionstests (Kapitel 08)

`userEvent` aus `storybook/test` erzeugt simulierte Ereignisse. Der Browser führt dafür keine **Standardaktionen** aus – Ereignis-Handler laufen, aber das, was der Browser bei einem echten Tastendruck selbst täte, passiert nicht (17.12.2026):

- Beispiel aus dem Referenzprojekt: Die Story `Layout/Modal → Close With Escape` schlug fehl. `userEvent.keyboard('{Escape}')` schloss das native `<dialog>` nicht, das `close`-Ereignis kam nie, `onClose` wurde nicht aufgerufen. In der App mit echter Tastatur funktionierte Escape.
- Unbemerkt blieb es, weil die Vitest-Tests in jsdom laufen und `showModal`/`close` dort ohnehin nachgebaut sind (`test-setup.ts`).
- Lösung in `Modal.tsx`: Escape per `onKeyDown` selbst behandeln (`preventDefault()` und genau einmal `onClose`), statt sich auf das native `close` zu verlassen. Nebeneffekt: Vorher lief `onClose` doppelt, weil `close` auch beim Schließen über `open = false` feuerte.
- Merksatz für die Folie: Interaktionstests prüfen das Verhalten der Komponente, nicht das des Browsers. Was der Browser „von selbst“ macht (Dialog per Escape schließen, Links öffnen, Formular per Enter absenden), entweder in der Komponente explizit behandeln oder im E2E-Test mit echtem Browser prüfen.

**Ort im Code:** `apps/travel-planner-react/src/components/Modal.tsx`, `Modal.stories.tsx`.

### Tabellen in MDX-Seiten (Kapitel 06)

MDX unterstützt seit Version 2 keine GitHub-Erweiterungen mehr (Tabellen, Aufgabenlisten, Durchstreichen). Eine Markdown-Tabelle erscheint auf der Docs-Seite als Fließtext mit `|`-Zeichen – im Referenzprojekt auf der Startseite „Einführung“ (17.12.2026).

- Lösung: `remark-gfm` installieren und in `.storybook/main.ts` beim Docs-Add-on eintragen:

  ```ts
  {
    name: '@storybook/addon-docs',
    options: {
      mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
    },
  },
  ```

- Nicht `@storybook/addon-mdx-gfm` verwenden: war nur eine Übergangshilfe für Storybook 7 und wird voraussichtlich entfernt.
- Alternative ohne Plugin: Tabelle als JSX (`<table>`) direkt in der MDX-Datei.
- Gute Live-Demo: Seite ohne Plugin zeigen, Plugin eintragen, neu starten.

**Ort im Code:** `apps/travel-planner-react/.storybook/main.ts`, `src/docs/Einfuehrung.mdx`.
