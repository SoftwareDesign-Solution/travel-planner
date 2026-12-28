# Travel Planner – Nuxt

## ✨ Beschreibung

Dieses Projekt ist ein Schulungsprojekt für die Nuxt-Entwicklung. Die App verwaltet Reiseziele: Katalog mit Filtern, persönliche Wishlist, eigene Ziele, Reiseplanung und KI-Vorschläge. Sie nutzt Nuxt mit Server-Routen, eine PostgreSQL-Datenbank mit Drizzle ORM (Prisma als Vergleich), die Anmeldung über `nuxt-auth-utils` sowie ein eigenes Modul und einen Layer.

---

## 🚀 Technologien

### **Frontend**

- **Nuxt**: Vue-Framework mit Server-Rendering, dateibasiertem Routing und Server-Routen
- **Vue**: komponentenbasiertes UI-Framework mit Composition API
- **Pinia**: State-Management, eingebunden über `@pinia/nuxt`
- **Vue Hook Form**: Formularverwaltung
- **Zod**: Schema-Validierung auf Client und Server
- **Reka UI**: Kalender für den Reisezeitraum, gestaltet mit Tailwind
- **Tailwind CSS**: Utility-first CSS-Framework

### **Backend und Datenbank**

- **PostgreSQL**: Neon oder lokal per Docker
- **Drizzle ORM** und **Drizzle Kit**: Schema, Migrationen und Seed
- **Prisma**: alternative Umsetzung zum Vergleich
- **nuxt-auth-utils**: Registrierung, Login und Sitzung

### **KI-Integration**

- **AI SDK** mit **@ai-sdk/google** und **@ai-sdk/openai**: KI-Vorschläge mit Structured Output und Streaming
- Provider `mock` und `rules` funktionieren ganz ohne API-Schlüssel

### **Testing**

- **Vitest**: Unit-Tests für Schemas, Utils und Server-Routen
- **Nuxt Test Utils**, **Vue Test Utils** und **happy-dom**: Komponententests in der Nuxt-Umgebung
- **Playwright**: End-to-End-Tests über `@nuxt/test-utils/playwright`

### **Build- und Entwicklungs-Tools**

- **TypeScript**: statische Typisierung
- **ESLint**: Code-Qualität, mit `@nuxt/eslint-config`
- **Docker Compose**: lokale PostgreSQL-Datenbank

---

## 📁 Projektstruktur

```text
app/                        # alles, was im Browser läuft
├── components/             # Komponenten der App (automatisch importiert)
├── composables/            # Datenladen und gemeinsamer Zustand
├── layouts/                # default und auth
├── middleware/             # Schutz der Seiten (auth.global.ts)
├── pages/                  # dateibasiertes Routing
│   ├── (auth)/             # Login und Registrierung
│   └── (main)/             # Katalog, Detailseiten
│       └── (protected)/    # nur mit Anmeldung: Wishlist, Reisen
└── utils/
e2e/                        # End-to-End-Tests mit Playwright (*.spec.ts)
└── support/                # Fixtures und Hilfsfunktionen
layers/ui/                  # Layer mit Tailwind-Theme und Basiskomponenten
modules/trip-calendar/      # eigenes Modul: Kalender-Export einer Reise
server/                     # Nitro-Server
├── api/                    # Server-Routen (auth, destinations, wishlist, trips, suggestions, …)
├── ai/                     # Provider und Prompts der KI-Vorschläge
├── db/
│   ├── drizzle/            # Schema und Migrationen (aktiv)
│   ├── prisma/             # Schema zum Vergleich
│   └── seed/               # Reiseziele für den Seed
├── services/               # Datenzugriff
└── utils/
shared/                     # von App und Server genutzt: Zod-Schemas, Typen, Datumsfunktionen
nuxt.config.ts
```

---

## 📚 Schulungsaufgaben

Im Verzeichnis `labs` liegt je Aufgabe ein Ordner mit dem Aufgabenblatt und eventuell vorgegebenen Dateien:

- `exercise-1-…`: …

Für jede Aufgabe gibt es eine Lösung in einem eigenen Branch:

- `solution-1-…`

Zum Wechseln in einen Lösungs-Branch:

```bash
git checkout solution-1-…
```

---

## 🌐 Setup & Installation

1. **Repository klonen:**

   ```bash
   git clone https://github.com/SoftwareDesign-Solution/travel-planner-nuxt.git
   cd travel-planner-nuxt
   ```

2. **Abhängigkeiten installieren:**

   ```bash
   npm install
   ```

3. **Umgebungsvariablen anlegen:** `.env.example` nach `.env` kopieren und mindestens `NUXT_DATABASE_URL` und `NUXT_APP_SECRET` eintragen. Die KI-Vorschläge laufen ohne API-Schlüssel mit dem Provider `rules`.

4. **Datenbank vorbereiten:**

   ```bash
   npm run db:up      # nur bei lokaler Datenbank mit Docker
   npm run db:migrate
   npm run db:seed
   ```

5. **Entwicklungsserver starten:**

   ```bash
   npm run dev
   ```

   Die App läuft unter http://localhost:4200.

---

## 🔧 Features

- **Katalog:** Reiseziele mit Suche, Saison, Typen und Sortierung, dazu eine Detailseite
- **Anmeldung:** Registrierung, Login und geschützte Seiten mit `nuxt-auth-utils`
- **Wishlist:** Ziele merken, eigene Ziele anlegen, bearbeiten und mit Rückfrage löschen
- **Reiseplanung:** Reisen zu Zielen der Wishlist planen, kommende und vergangene Reisen mit Status, Export als Kalender-Datei
- **KI-Vorschläge:** passende Ziele zu Reisezeitraum und Wishlist, aus dem Katalog oder neu recherchiert, mit Entwickleransicht
- **Modul und Layer:** eigenes Modul `trip-calendar` und Layer `ui` mit den Basiskomponenten
- **Testing:** Unit-, Komponenten- und End-to-End-Tests

---

## 🛠️ Entwicklungsskripte

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklungsserver starten |
| `npm run build` | Build erstellen |
| `npm run preview` | Build ansehen |
| `npm run lint` | Linting ausführen |
| `npm test` | Unit- und Komponententests |
| `npm run e2e` | Playwright-Tests (startet die App selbst) |
| `npm run db:up` / `db:down` | lokale Datenbank mit Docker starten bzw. stoppen |
| `npm run db:generate` | Migration aus dem Drizzle-Schema erzeugen |
| `npm run db:migrate` | Migrationen ausführen |
| `npm run db:seed` | Reiseziele importieren |
| `npm run db:studio` | Drizzle Studio öffnen |
| `npm run prisma:generate` / `prisma:migrate` / `prisma:seed` / `prisma:studio` | dasselbe mit Prisma |

---

## 🔍 Verwendete Bibliotheken (Auszug)

### **Abhängigkeiten:**

- `nuxt`, `vue`
- `pinia`, `@pinia/nuxt`
- `@vuehookform/core`, `zod`
- `nuxt-auth-utils`
- `drizzle-orm`, `drizzle-zod`, `@prisma/client`, `pg`, `@neondatabase/serverless`
- `ai`, `@ai-sdk/google`, `@ai-sdk/openai`
- `reka-ui`

### **DevDependencies:**

- `drizzle-kit`, `prisma`
- `typescript`, `tailwindcss`
- `eslint`, `@nuxt/eslint-config`
- `vitest`, `@nuxt/test-utils`, `@vue/test-utils`, `happy-dom`, `@playwright/test`
