# Travel Planner – Vue.js

## ✨ Beschreibung

Dieses Projekt ist ein Schulungsprojekt für die Vue.js-Entwicklung. Die App verwaltet Reiseziele: Katalog mit Filtern, persönliche Wishlist, eigene Ziele und Reiseplanung. Sie nutzt Vue mit der Composition API, Pinia, Pinia Colada, Vue Hook Form mit Zod und Tailwind CSS. Daten und Anmeldung kommen von einer simulierten API mit `json-server` und `json-server-auth`.

---

## 🚀 Technologien

### **Frontend**

- **Vue**: komponentenbasiertes UI-Framework mit Composition API
- **Vue Router**: clientseitiges Routing
- **Vue Hook Form**: Formularverwaltung
- **Zod**: Schema-Validierung für Formulare und API-Antworten
- **Axios**: HTTP-Client für die API
- **Tailwind CSS**: Utility-first CSS-Framework

### **State-Management und Datenladen**

- **Pinia**: Store für die Sitzung
- **Pinia Colada**: Datenladen und Mutationen mit Cache (`useQuery`, `useMutation`)

### **Backend-Simulation**

- **JSON-Server (v0.17.4)**: REST-API auf Port 3001
- **JSON-Server-Auth (v2.1.0)**: Registrierung, Login und geschützte Routen

### **Testing**

- **Vitest**: Unit- und Komponententests
- **Vue Test Utils**: Komponententests
- **Cypress**: End-to-End-Tests

### **Build- und Entwicklungs-Tools**

- **Vite**: Entwicklungs- und Build-Server
- **TypeScript**: statische Typisierung
- **ESLint**: Code-Qualität, mit Regeln für Vue und sortierte Importe
- **Vite-Plugins:**
  - `@vitejs/plugin-vue` für Vue
  - `@tailwindcss/vite` für Tailwind CSS

---

## 📁 Projektstruktur

Endstand nach allen Kapiteln (Advanced). In Vue.js Basics startet das Projekt flacher, ohne Feature-Ordner.

```text
cypress/               # End-to-End-Tests
├── e2e/               # Testfälle (*.cy.ts)
├── fixtures/          # Testdaten
└── support/           # eigene Kommandos
mock-api/              # Daten (data.json) und Zugriffsregeln (routes.json) der API
src/
├── app/               # Einstieg: Router, Layouts, allgemeine Seiten
├── components/        # wiederverwendbare UI-Bausteine (Formularfelder, Modal, Zustände)
├── features/          # fachliche Bereiche, jeweils mit index.ts als öffentlicher Schnittstelle
│   ├── auth/          # Registrierung, Login, Sitzung, Navigation Guards
│   ├── destinations/  # Katalog, Filter, Detailseite
│   ├── wishlist/      # Wishlist und eigene Ziele
│   └── trips/         # Reiseplanung
│       ├── components/
│       ├── pages/
│       ├── queries/   # Datenladen mit Pinia Colada (useQuery)
│       ├── mutations/ # Änderungen mit Pinia Colada (useMutation)
│       ├── services/  # Zugriff auf die API
│       ├── utils/
│       ├── routes.ts
│       └── index.ts
├── schemas/           # Zod-Schemas
├── services/          # API-Client und Endpunkte
├── types/
├── utils/
├── main.ts
└── styles.css         # Tailwind-Theme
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
   git clone https://github.com/SoftwareDesign-Solution/travel-planner-vue.git
   cd travel-planner-vue
   ```

2. **Abhängigkeiten installieren:**

   ```bash
   npm install
   ```

3. **Entwicklungsserver starten:**

   ```bash
   npm run dev
   ```

   Startet die API (http://localhost:3001) und die App (http://localhost:4200).

---

## 🔧 Features

- **Katalog:** Reiseziele mit Suche, Saison, Typen und Sortierung, dazu eine Detailseite
- **Anmeldung:** Registrierung, Login und Sitzung über die simulierte API
- **Wishlist:** Ziele merken, eigene Ziele anlegen, bearbeiten und mit Rückfrage löschen
- **Reiseplanung:** Reisen zu Zielen der Wishlist planen, kommende und vergangene Reisen mit Status
- **Feature-Ordner:** Code außerhalb eines Features importiert nur über dessen `index.ts`
- **Testing:** Unit-, Komponenten- und End-to-End-Tests

---

## 🛠️ Entwicklungsskripte

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | API und App starten |
| `npm run api` | nur die API starten |
| `npm run build` | Build erstellen |
| `npm run preview` | Build ansehen (http://localhost:4300) |
| `npm run lint` | Linting ausführen |
| `npm test` | Unit- und Komponententests |
| `npm run e2e` | Cypress-Tests (API und App müssen laufen) |

---

## 🔍 Verwendete Bibliotheken (Auszug)

### **Abhängigkeiten:**

- `vue`, `vue-router`
- `pinia`, `@pinia/colada`
- `@vuehookform/core`, `zod`
- `axios`

### **DevDependencies:**

- `json-server`, `json-server-auth`
- `vite`, `typescript`, `tailwindcss`
- `eslint`, `eslint-plugin-vue`
- `vitest`, `@vue/test-utils`, `cypress`
