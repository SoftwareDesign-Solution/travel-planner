# Travel Planner – Next.js

## ✨ Beschreibung

Dieses Projekt ist ein Schulungsprojekt für den Workshop „Next.js Fullstack“. Die App verwaltet Reiseziele: Katalog mit Filtern, persönliche Wishlist, eigene Ziele, Reiseplanung und KI-Vorschläge. Sie nutzt den App Router mit Server Components und Server Actions, eine PostgreSQL-Datenbank mit Drizzle ORM (Prisma als Vergleich) und eine eigene Sitzungsverwaltung.

Der Branch `main` enthält das Startprojekt. Die Funktionen bauen Sie im Workshop Aufgabe für Aufgabe ein, die Beschreibung unten zeigt den Endstand.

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
- **Sitzung:** eigene Anmeldung mit verschlüsseltem Cookie

### **KI-Integration**

- **AI SDK** mit **@ai-sdk/google** und **@ai-sdk/openai**: KI-Vorschläge mit Structured Output und Streaming
- Provider `mock` und `rules` funktionieren ganz ohne API-Schlüssel

### **Testing**

- **Vitest**: Unit-Tests für Schemas, Services und Hilfsfunktionen
- **React Testing Library**: Komponententests
- **Playwright**: End-to-End-Tests

### **Build- und Entwicklungs-Tools**

- **TypeScript**: statische Typisierung
- **ESLint**: Code-Qualität, mit den Regeln von Next.js
- **Docker Compose**: lokale PostgreSQL-Datenbank und Produktionsstart

---

## 📁 Projektstruktur

Endstand nach allen Aufgaben:

```text
labs/                       # Aufgabenblätter, Vorlagen und mitgelieferte Dateien
e2e/                        # End-to-End-Tests mit Playwright, legen Sie in Aufgabe 25 an
src/
├── app/                    # App Router: Seiten, Layouts, Route Handler
│   ├── (auth)/             # Login und Registrierung
│   ├── (main)/             # Katalog und Detailseiten
│   │   └── (protected)/    # nur mit Anmeldung: Wishlist, Reisen
│   └── api/                # Route Handler: Reiseziele, KI-Vorschläge, Health-Check
├── actions/                # Server Actions
├── components/             # Komponenten, die mehrere Funktionen nutzen
│   ├── ui/                 # allgemeine Bausteine, z. B. InputField und Modal
│   ├── wishlist/
│   ├── trips/
│   ├── suggestions/        # KI-Vorschläge
│   └── pagination/
├── db/
│   ├── drizzle/            # Schema, Migrationen und Seed (aktiv)
│   ├── prisma/             # Schema zum Vergleich
│   └── seed/               # Reiseziele als JSON
├── hooks/                  # Client-Hooks
├── lib/
│   ├── ai/                 # Provider und Prompts der KI-Vorschläge
│   └── session.ts          # Sitzung mit verschlüsseltem Cookie
├── schemas/                # Zod-Schemas
├── services/               # Datenzugriff, nur auf dem Server
├── test/                   # Hilfsdateien für die Tests
├── utils/
└── proxy.ts                # schützt die Seiten, die eine Anmeldung brauchen
```

---

## 📚 Schulungsaufgaben

Im Verzeichnis `labs` liegt je Aufgabe ein Ordner mit dem Aufgabenblatt. Bei manchen Aufgaben gehören HTML-Vorlagen oder fertige Dateien im Ordner `files` dazu.

| Nr. | Aufgabe | Minuten | Lösungs-Branch |
| ---: | --- | ---: | --- |
| 1 | [Grundstruktur des Travel Planners erstellen](labs/exercise-1-grundstruktur-des-travel-planners-erstellen/exercise-1-grundstruktur-des-travel-planners-erstellen.md) | 15 | `solution-1-grundstruktur-des-travel-planners-erstellen` |
| 2 | [DestinationCard und DestinationGrid erstellen](labs/exercise-2-destinationcard-und-destinationgrid-erstellen/exercise-2-destinationcard-und-destinationgrid-erstellen.md) | 40 | `solution-2-destinationcard-und-destinationgrid-erstellen` |
| 3 | [Detailseiten für Reiseziele erstellen](labs/exercise-3-detailseiten-fuer-reiseziele-erstellen/exercise-3-detailseiten-fuer-reiseziele-erstellen.md) | 45 | `solution-3-detailseiten-fuer-reiseziele-erstellen` |
| 4 | [Ladezustände und Fehlerseiten implementieren](labs/exercise-4-ladezustaende-und-fehlerseiten-implementieren/exercise-4-ladezustaende-und-fehlerseiten-implementieren.md) | 45 | `solution-4-ladezustaende-und-fehlerseiten-implementieren` |
| 5 | [Reiseziel-Detailseiten für Suchmaschinen optimieren](labs/exercise-5-reiseziel-detailseiten-fuer-suchmaschinen-optimieren/exercise-5-reiseziel-detailseiten-fuer-suchmaschinen-optimieren.md) | 40 | `solution-5-reiseziel-detailseiten-fuer-suchmaschinen-optimieren` |
| 6 | [PostgreSQL mit dem Travel Planner verbinden](labs/exercise-6-postgresql-mit-dem-travel-planner-verbinden/exercise-6-postgresql-mit-dem-travel-planner-verbinden.md) | 25 | `solution-6-postgresql-mit-dem-travel-planner-verbinden` |
| 7 | [Datenmodell des Travel Planners erstellen](labs/exercise-7-datenmodell-des-travel-planners-erstellen/exercise-7-datenmodell-des-travel-planners-erstellen.md) | 45 | `solution-7-datenmodell-des-travel-planners-erstellen` |
| 8 | [Reiseziele und Detailinformationen dynamisch laden](labs/exercise-8-reiseziele-und-detailinformationen-dynamisch-laden/exercise-8-reiseziele-und-detailinformationen-dynamisch-laden.md) | 35 | `solution-8-reiseziele-und-detailinformationen-dynamisch-laden` |
| 9 | [REST-Endpunkt für Reiseziele erstellen](labs/exercise-9-rest-endpunkt-fuer-reiseziele-erstellen/exercise-9-rest-endpunkt-fuer-reiseziele-erstellen.md) | 20 | `solution-9-rest-endpunkt-fuer-reiseziele-erstellen` |
| 10 | [CRUD-Funktionen für die Wishlist implementieren](labs/exercise-10-crud-funktionen-fuer-die-wishlist-implementieren/exercise-10-crud-funktionen-fuer-die-wishlist-implementieren.md) | 60 | `solution-10-crud-funktionen-fuer-die-wishlist-implementieren` |
| 11 | [Formular für eigene Ziele mit Validierung erstellen](labs/exercise-11-formular-fuer-eigene-ziele-mit-validierung-erstellen/exercise-11-formular-fuer-eigene-ziele-mit-validierung-erstellen.md) | 70 | `solution-11-formular-fuer-eigene-ziele-mit-validierung-erstellen` |
| 12 | [Wishlist nach Änderungen aktualisieren](labs/exercise-12-wishlist-nach-aenderungen-aktualisieren/exercise-12-wishlist-nach-aenderungen-aktualisieren.md) | 45 | `solution-12-wishlist-nach-aenderungen-aktualisieren` |
| 13 | [Authentifizierung konfigurieren](labs/exercise-13-authentifizierung-konfigurieren/exercise-13-authentifizierung-konfigurieren.md) | 25 | `solution-13-authentifizierung-konfigurieren` |
| 14 | [Login und Registrierung implementieren](labs/exercise-14-login-und-registrierung-implementieren/exercise-14-login-und-registrierung-implementieren.md) | 50 | `solution-14-login-und-registrierung-implementieren` |
| 15 | [Benutzerbezogene Navigation erstellen](labs/exercise-15-benutzerbezogene-navigation-erstellen/exercise-15-benutzerbezogene-navigation-erstellen.md) | 60 | `solution-15-benutzerbezogene-navigation-erstellen` |
| 16 | [Persönlichen Bereich des Travel Planners schützen](labs/exercise-16-persoenlichen-bereich-des-travel-planners-schuetzen/exercise-16-persoenlichen-bereich-des-travel-planners-schuetzen.md) | 30 | `solution-16-persoenlichen-bereich-des-travel-planners-schuetzen` |
| 17 | [Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen](labs/exercise-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen/exercise-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen.md) | 70 | `solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen` |
| 18 | [Zugriffsrechte mit zwei Benutzerkonten überprüfen](labs/exercise-18-zugriffsrechte-mit-zwei-benutzerkonten-ueberpruefen/exercise-18-zugriffsrechte-mit-zwei-benutzerkonten-ueberpruefen.md) | 30 | – |
| 19 | [KI-Agenten für den Travel Planner vorbereiten](labs/exercise-19-ki-agenten-fuer-den-travel-planner-vorbereiten/exercise-19-ki-agenten-fuer-den-travel-planner-vorbereiten.md) | 25 | – |
| 20 | [AGENTS.md und Entwicklungsauftrag für die Wishlist-Suche erstellen](labs/exercise-20-agents-md-und-entwicklungsauftrag-fuer-die-wishlist-suche-erstellen/exercise-20-agents-md-und-entwicklungsauftrag-fuer-die-wishlist-suche-erstellen.md) | 35 | – |
| 21 | [Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern](labs/exercise-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern/exercise-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern.md) | 55 | `solution-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern` |
| 22 | [Generierten Quellcode überprüfen und verbessern](labs/exercise-22-generierten-quellcode-ueberpruefen-und-verbessern/exercise-22-generierten-quellcode-ueberpruefen-und-verbessern.md) | 40 | – |
| 23 | [KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen](labs/exercise-23-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen/exercise-23-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen.md) | 90 | `solution-23-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen` |
| 24 | [Suchkomponente automatisiert testen](labs/exercise-24-suchkomponente-automatisiert-testen/exercise-24-suchkomponente-automatisiert-testen.md) | 45 | `solution-24-suchkomponente-automatisiert-testen` |
| 25 | [Wishlist-Suche automatisiert testen](labs/exercise-25-wishlist-suche-automatisiert-testen/exercise-25-wishlist-suche-automatisiert-testen.md) | 45 | – |
| 26 | [Travel Planner lokal im Produktionsmodus starten](labs/exercise-26-travel-planner-lokal-im-produktionsmodus-starten/exercise-26-travel-planner-lokal-im-produktionsmodus-starten.md) | 25 | – |
| 27 | [Produktive PostgreSQL-Datenbank einrichten](labs/exercise-27-produktive-postgresql-datenbank-einrichten/exercise-27-produktive-postgresql-datenbank-einrichten.md) | 25 | – |
| 28 | [Travel Planner auf Vercel bereitstellen](labs/exercise-28-travel-planner-auf-vercel-bereitstellen/exercise-28-travel-planner-auf-vercel-bereitstellen.md) | 30 | `solution-28-travel-planner-auf-vercel-bereitstellen` |
| 29 | [Docker-Image für den Travel Planner erstellen](labs/exercise-29-docker-image-fuer-den-travel-planner-erstellen/exercise-29-docker-image-fuer-den-travel-planner-erstellen.md) | 35 | `solution-29-docker-image-fuer-den-travel-planner-erstellen` |
| 30 | [Travel Planner mit Docker Compose bereitstellen](labs/exercise-30-travel-planner-mit-docker-compose-bereitstellen/exercise-30-travel-planner-mit-docker-compose-bereitstellen.md) | 40 | `solution-30-travel-planner-mit-docker-compose-bereitstellen` |
| 31 | [Produktionsumgebungen mit Playwright überprüfen](labs/exercise-31-produktionsumgebungen-mit-playwright-ueberpruefen/exercise-31-produktionsumgebungen-mit-playwright-ueberpruefen.md) | 40 | `solution-31-produktionsumgebungen-mit-playwright-ueberpruefen` |

Ein Strich bedeutet: Zu dieser Aufgabe gibt es keinen eigenen Branch. Die Lösung steht dann nur im Aufgabenblatt unter „Show solution“.

Zum Wechseln in einen Lösungs-Branch:

```bash
git switch solution-3-detailseiten-fuer-reiseziele-erstellen
pnpm install
```

Alle Änderungen einer Aufgabe zeigt der Vergleich mit dem Branch davor:

```bash
git diff origin/solution-2-destinationcard-und-destinationgrid-erstellen origin/solution-3-detailseiten-fuer-reiseziele-erstellen
```

---

## 🌐 Setup & Installation

**Voraussetzungen:** Node.js ab Version 22, pnpm, Git und ab Aufgabe 6 Docker oder ein Konto bei [Neon](https://neon.com).

**Bitte das Repository zum Workshop frisch klonen.** Vor jedem Termin werden alle Branches neu erstellt.

1. **Repository klonen:**

   ```bash
   git clone https://github.com/SoftwareDesign-Solution/travel-planner-next.git
   cd travel-planner-next
   ```

2. **Abhängigkeiten installieren:**

   ```bash
   pnpm install
   ```

3. **Entwicklungsserver starten:**

   ```bash
   pnpm dev
   ```

   Die App läuft unter http://localhost:3000.

Mehr brauchen Sie für die ersten Aufgaben nicht.

### Datenbank (ab Aufgabe 6)

Die Datenbank und die `.env` richten Sie in den Aufgaben 6 und 7 selbst ein. Starten Sie stattdessen direkt mit einem späteren Lösungs-Branch, gehen Sie so vor:

1. Datei `.env` im Projekt-Root anlegen:

   ```bash
   DATABASE_URL=postgresql://travel_planner:travel_planner@localhost:5432/travel_planner
   DIRECT_URL=postgresql://travel_planner:travel_planner@localhost:5432/travel_planner
   # mindestens 32 Zeichen, erzeugen mit: node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   SESSION_SECRET=
   # KI-Vorschläge ohne API-Schlüssel
   AI_PROVIDER=rules
   ```

2. Datenbank vorbereiten:

   ```bash
   pnpm db:up        # nur bei lokaler Datenbank mit Docker
   pnpm db:migrate
   pnpm db:seed
   ```

Die `.env` gehört nicht ins Repository.

---

## 🔧 Features

- **Katalog:** Reiseziele mit Suche, Saison, Typen und Sortierung, dazu eine Detailseite
- **REST-Endpunkt:** Katalog als JSON unter `/api/destinations`
- **Anmeldung:** Registrierung, Login und geschützte Seiten
- **Wishlist:** Ziele merken, eigene Ziele anlegen, bearbeiten und mit Rückfrage löschen, Suche und Filter auf dem Server mit Seitennavigation
- **Reiseplanung:** Reisen zu Zielen der Wishlist planen, kommende und vergangene Reisen mit Status
- **KI-Vorschläge:** passende Ziele zu Reisezeitraum und Wishlist, aus dem Katalog oder neu recherchiert, mit Entwickleransicht
- **Testing:** Unit-, Komponenten- und End-to-End-Tests

---

## 🛠️ Entwicklungsskripte

| Befehl | Zweck |
| --- | --- |
| `pnpm dev` | Entwicklungsserver starten |
| `pnpm build` | Build erstellen |
| `pnpm start` | Build starten |
| `pnpm lint` | Linting ausführen |
| `pnpm typecheck` | Typen prüfen |
| `pnpm test` | Unit- und Komponententests |
| `pnpm test:e2e` | Playwright-Tests, ab Aufgabe 25 |
| `pnpm db:up` / `db:down` | lokale Datenbank mit Docker starten bzw. stoppen |
| `pnpm db:generate` | Migration aus dem Drizzle-Schema erzeugen |
| `pnpm db:migrate` | Migrationen ausführen |
| `pnpm db:seed` | Reiseziele importieren |
| `pnpm db:studio` | Drizzle Studio öffnen |
| `pnpm prisma:generate` / `prisma:migrate` / `prisma:seed` / `prisma:studio` | dasselbe mit Prisma |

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
- `vitest`, `@testing-library/react`, `@playwright/test`
