# Travel Planner – Next.js

## ✨ Beschreibung

Dieses Projekt ist ein Schulungsprojekt für die Next.js-Entwicklung. Die App verwaltet Reiseziele: Katalog mit Filtern, persönliche Wishlist, eigene Ziele, Reiseplanung und KI-Vorschläge. Sie nutzt den App Router mit Server Components und Server Actions, eine PostgreSQL-Datenbank mit Drizzle ORM (Prisma als Vergleich) und eine eigene Sitzungsverwaltung.

---

## 🚀 Technologien

### **Frontend**

- **Next.js**: React-Framework mit App Router, Server Components und Server Actions
- **React**: komponentenbasiertes UI-Framework
- **React Hook Form**: Formularverwaltung, zusammen mit `useActionState`
- **Zod**: Schema-Validierung auf Client und Server
- **React Day Picker**: Kalender für den Reisezeitraum
- **Tailwind CSS**: Utility-first CSS-Framework

### **Backend und Datenbank**

- **PostgreSQL**: Neon oder lokal per Docker
- **Drizzle ORM** und **Drizzle Kit**: Schema, Migrationen und Seed
- **Prisma**: alternative Umsetzung zum Vergleich
- **Sitzung:** eigene Anmeldung mit signiertem Cookie

### **KI-Integration**

- **AI SDK** mit **@ai-sdk/google** und **@ai-sdk/openai**: KI-Vorschläge mit Structured Output und Streaming
- Provider `mock` und `rules` funktionieren ganz ohne API-Schlüssel

### **Testing**

- **Vitest**: Unit-Tests für Schemas, Services und Hilfsfunktionen
- **Playwright**: End-to-End-Tests

### **Build- und Entwicklungs-Tools**

- **TypeScript**: statische Typisierung
- **ESLint**: Code-Qualität, mit den Regeln von Next.js
- **Docker Compose**: lokale PostgreSQL-Datenbank

---

## 📁 Projektstruktur

```text
e2e/                        # End-to-End-Tests mit Playwright (*.spec.ts)
└── support/                # Fixtures und Hilfsfunktionen
src/
├── app/                    # App Router: Seiten, Layouts, Route Handler
│   ├── (auth)/             # Login und Registrierung
│   ├── (main)/             # Katalog und Detailseiten
│   │   └── (protected)/    # nur mit Anmeldung: Wishlist, Reisen
│   └── api/suggestions/    # Route Handler für die KI-Vorschläge (Streaming)
├── actions/                # Server Actions
├── components/             # UI-Bausteine (Server und Client Components)
├── db/
│   ├── drizzle/            # Schema und Migrationen (aktiv)
│   ├── prisma/             # Schema zum Vergleich
│   └── seed/               # Reiseziele für den Seed
├── hooks/                  # Client-Hooks
├── lib/
│   ├── ai/                 # Provider und Prompts der KI-Vorschläge
│   └── session.ts          # Sitzung mit signiertem Cookie
├── schemas/                # Zod-Schemas
├── services/               # Datenzugriff, nur auf dem Server
├── types/
├── utils/
└── proxy.ts                # schützt die Seiten, die eine Anmeldung brauchen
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
   git clone https://github.com/SoftwareDesign-Solution/travel-planner-next.git
   cd travel-planner-next
   ```

2. **Abhängigkeiten installieren:**

   ```bash
   npm install
   ```

3. **Umgebungsvariablen anlegen:** `.env.example` nach `.env` kopieren und mindestens `DATABASE_URL` und `SESSION_SECRET` eintragen. Die KI-Vorschläge laufen ohne API-Schlüssel mit dem Provider `rules`.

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

   Die App läuft unter http://localhost:3000.

---

## 🔧 Features

- **Katalog:** Reiseziele mit Suche, Saison, Typen und Sortierung, dazu eine Detailseite
- **Anmeldung:** Registrierung, Login und geschützte Seiten
- **Wishlist:** Ziele merken, eigene Ziele anlegen, bearbeiten und mit Rückfrage löschen
- **Reiseplanung:** Reisen zu Zielen der Wishlist planen, kommende und vergangene Reisen mit Status
- **KI-Vorschläge:** passende Ziele zu Reisezeitraum und Wishlist, aus dem Katalog oder neu recherchiert, mit Entwickleransicht
- **Testing:** Unit- und End-to-End-Tests

---

## 🛠️ Entwicklungsskripte

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklungsserver starten |
| `npm run build` | Build erstellen |
| `npm start` | Build starten |
| `npm run lint` | Linting ausführen |
| `npm test` | Unit-Tests |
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

- `next`, `react`, `react-dom`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `drizzle-orm`, `drizzle-zod`, `@prisma/client`, `pg`, `@neondatabase/serverless`
- `ai`, `@ai-sdk/google`, `@ai-sdk/openai`
- `react-day-picker`

### **DevDependencies:**

- `drizzle-kit`, `prisma`
- `typescript`, `tailwindcss`
- `eslint`, `eslint-config-next`
- `vitest`, `@playwright/test`
