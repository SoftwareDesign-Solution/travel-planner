# Travel Planner

Referenzprojekt für die Frontend-Workshops von [SoftwareDesign-Solution](https://github.com/SoftwareDesign-Solution): eine Reiseplanungs-App, viermal umgesetzt – mit **React**, **Next.js**, **Vue** und **Nuxt**.

> **Status:** Alle vier Apps sind fachlich umgesetzt. Offene Restpunkte und Entscheidungen stehen in der [Roadmap](docs/ROADMAP.md).

## Worum es geht

Die App besteht aus einem öffentlichen **Katalog mit Reisezielen** (Suche, Filter, Sortierung, Detailseiten) und einer **persönlichen Wishlist**, die nach Registrierung und Login verfügbar ist. Zu jedem Ziel der Wishlist lassen sich **konkrete Reisen planen** – mit Zeitraum, Notizen und Status.

In Next.js & Nuxt gibt es zusätzlich **[KI-Vorschläge](#ki-vorschläge)**: passende Reiseziele aus dem Katalog und neue Ideen von einem Sprachmodell. React und Vue bekommen die Funktion nicht, weil ihnen ein eigenes Backend für den API-Schlüssel fehlt.

Alle vier Apps sind fachlich und optisch nahezu identisch, technisch aber bewusst framework-typisch umgesetzt. Sie teilen **keinen Code** – jede App bringt ihre eigenen Typen, Schemas, Demodaten und ihre eigene Backend-Anbindung mit. Aus jeder App entstehen eigenständige [Workshop-Projekte](#workshops); das Nx-Setup dieses Repositorys bekommen Workshop-Teilnehmer nicht zu sehen.

## Screenshots

| Katalog | Detailseite |
| --- | --- |
| ![Katalog mit Suche, Filtern und Reisezielen](docs/screenshots/01-katalog.png) | ![Detailseite von Kyoto mit Fakten, bester Reisezeit und Kosten](docs/screenshots/02-detailseite.png) |
| **Wishlist** | **Reise planen** |
| ![Wishlist mit gemerkten Zielen und Hinweis auf geplante Reisen](docs/screenshots/04-wishlist.png) | ![Modal „Reise planen“ mit Zeitraum, Notizen und Hinweis zu den Nächten](docs/screenshots/05-reise-planen.png) |
| **Meine Reisen** | **Login** |
| ![Kommende und vergangene Reisen mit Status](docs/screenshots/06-meine-reisen.png) | ![Login mit Bild und Formular](docs/screenshots/03-login.png) |
| **KI-Vorschläge** (Next.js & Nuxt) | **Detailseite eines KI-Ziels** (Next.js & Nuxt) |
| ![Seitenpanel mit Vorschlägen aus dem Katalog und einem neuen Ziel](docs/screenshots/07-ki-vorschlaege.png) | ![Detailseite von Rom mit Angaben der KI und einem Foto von Wikimedia Commons](docs/screenshots/08-ki-detailseite.png) |

Die Bilder zeigen die Next.js-App; die anderen drei sehen nahezu gleich aus, React und Vue ohne KI-Vorschläge. Die KI-Bilder zeigen eine vorbereitete Beispielantwort, kein echtes Modell. Erzeugt werden sie mit Playwright (`pnpm next:screenshots`, siehe `apps/travel-planner-next-e2e/playwright.screenshots.config.ts`).

## Apps

| App | Framework | Formulare | State | Backend |
| --- | --- | --- | --- | --- |
| `apps/travel-planner-react` | React + Vite, React Router | React Hook Form + Zod | Redux Toolkit | Mock-API (json-server-auth) |
| `apps/travel-planner-next` | Next.js (App Router) | React Hook Form + Zod, Server Actions | – | PostgreSQL (Neon/Docker), Drizzle, Prisma zum Vergleich |
| `apps/travel-planner-vue` | Vue + Vite, Vue Router | Vue Hook Form + Zod | Pinia, Pinia Colada | Mock-API (json-server-auth) |
| `apps/travel-planner-nuxt` | Nuxt | Vue Hook Form + Zod, Server-Routen | `useAsyncData`, `useState` | PostgreSQL (Neon/Docker), Drizzle, Prisma zum Vergleich |

Gemeinsam für alle: TypeScript, Tailwind CSS 4, Vitest. Die E2E-Tests laufen bei React und Vue mit Cypress, bei Next.js und Nuxt mit Playwright. Next.js und Nuxt teilen sich dieselbe Datenbank; die Migrationen liegen bei Next.js.

## Voraussetzungen

- **Node.js** 22 LTS oder neuer
- **pnpm** 11 (Version ist in der `package.json` unter `packageManager` festgelegt, z. B. über Corepack: `corepack enable`)
- **Nx** wird lokal über `pnpm exec nx` verwendet (aktuell 24.x), eine globale Installation ist nicht nötig
- Für Next.js und Nuxt: ein Neon-Konto **oder** Docker für eine lokale PostgreSQL

## Einrichtung

```bash
git clone https://github.com/SoftwareDesign-Solution/travel-planner.git
cd travel-planner
pnpm install
```

Vue braucht keine weiteren Schritte, React nur für Chromatic. Next.js und Nuxt brauchen je eine eigene `.env` und die Datenbank:

```bash
cp apps/travel-planner-next/.env.example apps/travel-planner-next/.env
cp apps/travel-planner-nuxt/.env.example apps/travel-planner-nuxt/.env
# danach SESSION_SECRET (Next.js) und NUXT_APP_SECRET (Nuxt) eintragen, siehe Kommentare in den Dateien

pnpm next:db:up        # lokale PostgreSQL mit Docker starten (entfällt mit Neon)
pnpm next:db:migrate   # Tabellen anlegen, gilt für beide Apps
pnpm next:db:seed      # Reiseziele einspielen
```

Eine `.env` wird nie committet. Welche Variablen es gibt, steht kommentiert in der `.env.example` der jeweiligen App.

## Apps starten

Alle Befehle aus dem Workspace-Root, aufgerufen mit `pnpm <script>` (z. B. `pnpm react:dev`):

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

> React, Vue und Nuxt starten alle auf Port **4200**, Next.js auf **3000** – von React, Vue und Nuxt immer nur eine App gleichzeitig starten.

Die Scripts rufen Nx-Targets auf; direkt geht es so (Beispiel React, für andere Apps den Projektnamen tauschen):

```bash
pnpm exec nx serve @travel-planner/travel-planner-react       # nur die App
pnpm exec nx typecheck @travel-planner/travel-planner-react   # TypeScript
pnpm exec nx show project @travel-planner/travel-planner-react  # alle verfügbaren Targets
pnpm exec nx run-many -t lint typecheck test build            # alles auf einmal prüfen
```

Die Mock-API (React, Vue) läuft in beiden Apps auf Port 3001. Mehr zu Datenbank und Ports steht in der [Roadmap](docs/ROADMAP.md#projekte-starten).

### Hinweis für Windows ARM64

Cypress bringt esbuild nur für x64 mit. Auf Windows-ARM64-Geräten in `apps/travel-planner-react-e2e/.env` bzw. `apps/travel-planner-vue-e2e/.env` die Variable `ESBUILD_BINARY_PATH` setzen (Erklärung in der `.env.example` im Root).

## KI-Vorschläge

Der Button „✦ KI-Vorschläge“ im Header öffnet ein Seitenpanel. Es schlägt Reiseziele vor, passend zum Reisezeitraum, zu den häufigsten Typen der Wishlist und zu einem freien Wunsch wie „Städtereise am Wasser“.

- **Datenquelle wählbar:** nur Katalog, nur neue Ziele oder beides getrennt gruppiert.
- **Der Mensch entscheidet:** Neue Ziele landen erst nach Prüfung im Formular in der Wishlist. Angaben der KI sind als Schätzung gekennzeichnet, Unbekanntes bleibt leer.
- **Detailseite für neue Ziele** mit Reisezeit, Kosten und Höhepunkten. Die Fotos kommen von Wikimedia Commons, ein Schlüssel ist dafür nicht nötig.
- **Entwickleransicht** im Panel: Provider und Datenquelle umschalten, Prompt bzw. Berechnung, Token-Verbrauch und Rohantwort ansehen.
- **Sicher eingebunden:** Der API-Schlüssel bleibt auf dem Server, jede Antwort wird mit Zod geprüft und mit dem Katalog abgeglichen, und es gilt ein Tageslimit pro Person.

Wer die Vorschläge macht, bestimmt `AI_PROVIDER` (Nuxt: `NUXT_AI_PROVIDER`):

| Wert | Vorschläge | API-Schlüssel |
| --- | --- | --- |
| `mock` | feste Testantwort, für UI-Entwicklung und Tests | nein |
| `rules` | Berechnung aus Reisezeit und Typen, ganz ohne KI, nur Ziele aus dem Katalog | nein |
| `llm` | Sprachmodell von Google oder OpenAI über das [AI SDK](https://ai-sdk.dev), auf Wunsch mit Web-Recherche | ja |

Jede App hat ihre eigene `.env`. Beispiel für Google Gemini in `apps/travel-planner-next/.env`:

```bash
AI_PROVIDER=llm
AI_VENDOR=google                  # oder openai mit OPENAI_API_KEY
AI_MODEL=gemini-3.5-flash-lite
AI_WEB_SEARCH=true                # neue Ziele vorher im Web recherchieren
GOOGLE_GENERATIVE_AI_API_KEY=     # eigener Schlüssel, nie committen
AI_DAILY_LIMIT=5                  # Anfragen pro Person und Tag, nur für llm
```

In `apps/travel-planner-nuxt/.env` heißen die Variablen gleich, beginnen aber mit `NUXT_`, z. B. `NUXT_AI_PROVIDER` oder `NUXT_GOOGLE_GENERATIVE_AI_API_KEY`. So übernimmt Nuxt sie in die `runtimeConfig`. Das Tageslimit zählt pro Konto für beide Apps zusammen, weil sie sich die Datenbank teilen.

Ohne Modell und Schlüssel laufen die Apps mit `rules`. Alle Variablen sind in der `.env.example` der jeweiligen App erklärt. Die E2E-Tests nutzen nur `mock` und `rules` und rufen nie ein echtes Modell auf.

## Projektstruktur

```
travel-planner/
├─ apps/
│  ├─ travel-planner-react/       + travel-planner-react-e2e/
│  ├─ travel-planner-next/        + travel-planner-next-e2e/
│  ├─ travel-planner-vue/         + travel-planner-vue-e2e/
│  └─ travel-planner-nuxt/        + travel-planner-nuxt-e2e/
├─ docs/
│  ├─ ROADMAP.md                  Planung, Phasen, Entscheidungen
│  ├─ TEMPLATE.md                 Code-Struktur, TSDoc-Header, Marker
│  └─ WORKSHOP-THEMEN.md          Hintergrund für Folien und Übungen
├─ tools/                         Export der Workshop-Projekte
├─ CLAUDE.md                      Konventionen für Claude Code
├─ tsdoc.json                     Registrierte TSDoc-Tags (Workshop-/Aufgaben-Marker)
└─ nx.json · package.json · pnpm-workspace.yaml
```

Pakete werden **je App** installiert (`pnpm add … --filter @travel-planner/travel-planner-<app>`); im Root liegt nur Workspace-Tooling.

## Workshops

Aus den Apps entstehen eigenständige Workshop-Repositories, die vor jedem Termin automatisch neu erzeugt werden:

| Workshop | Repository |
| --- | --- |
| React Basics | `travel-planner-react-basics` |
| React Advanced | `travel-planner-react-advanced` |
| Next.js | `travel-planner-next` |
| Vue Basics | `travel-planner-vue-basics` |
| Vue Advanced | `travel-planner-vue-advanced` |
| Nuxt | `travel-planner-nuxt` |
| Storybook | `travel-planner-storybook` |

Wie Basics- und Advanced-Varianten sowie Aufgaben im Code markiert werden, beschreiben [Roadmap](docs/ROADMAP.md) und [Template](docs/TEMPLATE.md).

## Mitwirken und Konventionen

- Commits nach [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): message` – Typen und Scopes in der [Roadmap](docs/ROADMAP.md#commit-konvention)
- Code-Struktur und Kommentare (TSDoc) nach [docs/TEMPLATE.md](docs/TEMPLATE.md)
- Hinweise für die Arbeit mit Claude Code in der [CLAUDE.md](CLAUDE.md)

## Lizenz

[MIT](LICENSE.md) © SoftwareDesign-Solution
