# Travel Planner – React

## ✨ Beschreibung

Dieses Projekt ist ein Schulungsprojekt für die React-Entwicklung. Die App verwaltet Reiseziele: Katalog mit Filtern, persönliche Wishlist, eigene Ziele und Reiseplanung. Sie nutzt React, Redux Toolkit, React Hook Form mit Zod und Tailwind CSS. Daten und Anmeldung kommen von einer simulierten API mit `json-server` und `json-server-auth`.

---

## 🚀 Technologien

### **Frontend**

- **React**: komponentenbasiertes UI-Framework
- **React Router**: clientseitiges Routing
- **React Hook Form**: Formularverwaltung, angebunden über `@hookform/resolvers`
- **Zod**: Schema-Validierung für Formulare und API-Antworten
- **Axios**: HTTP-Client für die API
- **Tailwind CSS**: Utility-first CSS-Framework

### **State-Management**

- **Redux Toolkit**: Sitzung, Wishlist und Reisen
- **React Redux**: Bindings für Redux in React

### **Backend-Simulation**

- **JSON-Server (v0.17.4)**: REST-API auf Port 3001
- **JSON-Server-Auth (v2.1.0)**: Registrierung, Login und geschützte Routen

### **Testing**

- **Vitest**: Unit- und Komponententests
- **Testing Library**:
  - React Testing Library
  - Jest DOM
  - User Event
- **Cypress**: End-to-End-Tests

### **Build- und Entwicklungs-Tools**

- **Vite**: Entwicklungs- und Build-Server
- **TypeScript**: statische Typisierung
- **ESLint**: Code-Qualität, mit Regeln für React Hooks und sortierte Importe
- **Vite-Plugins:**
  - `@vitejs/plugin-react` für React
  - `@tailwindcss/vite` für Tailwind CSS

---

## 📁 Projektstruktur

Endstand nach allen Kapiteln (Advanced). In React Basics startet das Projekt flacher, ohne Feature-Ordner.

```text
cypress/               # End-to-End-Tests
├── e2e/               # Testfälle (*.cy.ts)
├── fixtures/          # Testdaten
└── support/           # eigene Kommandos (z. B. cy.login)
mock-api/              # Daten (data.json) und Zugriffsregeln (routes.json) der API
src/
├── app/               # Einstieg: Router, Store, Layouts, allgemeine Seiten
├── components/        # wiederverwendbare UI-Bausteine (Formularfelder, Modal, Zustände)
├── features/          # fachliche Bereiche, jeweils mit index.ts als öffentlicher Schnittstelle
│   ├── auth/          # Registrierung, Login, Sitzung
│   ├── destinations/  # Katalog, Filter, Detailseite
│   ├── wishlist/      # Wishlist und eigene Ziele
│   └── trips/         # Reiseplanung
│       ├── components/
│       ├── pages/
│       ├── services/  # Zugriff auf die API
│       ├── store/     # Redux-Slice
│       ├── utils/
│       ├── routes.tsx
│       └── index.ts
├── hooks/             # allgemeine Hooks
├── schemas/           # Zod-Schemas
├── services/          # API-Client und Endpunkte
├── types/
├── utils/
├── main.tsx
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
   git clone https://github.com/SoftwareDesign-Solution/travel-planner-react.git
   cd travel-planner-react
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

- `react`, `react-dom`, `react-router`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `@reduxjs/toolkit`, `react-redux`
- `axios`

### **DevDependencies:**

- `json-server`, `json-server-auth`
- `vite`, `typescript`, `tailwindcss`
- `eslint`, `typescript-eslint`
- `vitest`, `@testing-library/react`, `cypress`
