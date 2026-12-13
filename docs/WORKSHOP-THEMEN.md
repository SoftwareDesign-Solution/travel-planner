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

### Slices selbst registrieren lassen (Redux Toolkit 2)

- Der Store kennt die Features nicht mehr: `combineSlices` im Store, jeder Slice hängt sich per `.inject()` selbst ein.
- Die Abhängigkeit ist umgedreht (Feature → Store statt Store → Feature), dadurch entsteht kein Import-Kreis.
- Sinnvoll ab dem zweiten Slice (Auth); für Einsteiger eher abstrakt, daher nur Advanced.
- ROADMAP: Phase 8, `refactor(react): inject feature slices into store`.

## Nx-Workshop

### Nx-Bibliotheken pro Feature

- Jedes Feature wird eine eigene Nx-Library mit `index.ts` als Public API.
- `@nx/enforce-module-boundaries` prüft die Grenzen über Tags (z. B. `type:feature`, `type:data-access`, `scope:destinations`).
- Echte Modulgrenzen statt Konvention; Verstöße meldet ESLint.
- Für den Travel Planner selbst zu viel und gegen die Entscheidung „Apps teilen keinen Code“ – daher nur als Thema im Nx-Workshop, nicht im Referenzprojekt.
