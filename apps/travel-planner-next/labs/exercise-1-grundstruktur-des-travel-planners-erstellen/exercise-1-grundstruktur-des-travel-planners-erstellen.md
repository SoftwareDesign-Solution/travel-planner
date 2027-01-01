- [1. Grundstruktur des Travel Planners erstellen](#1-grundstruktur-des-travel-planners-erstellen)
  - [1.1 Layout der Route Group anlegen](#11-layout-der-route-group-anlegen)
  - [1.2 Startseite und Katalogseite anlegen](#12-startseite-und-katalogseite-anlegen)

Bearbeitungszeit: 15 Minuten

The solution branch for the whole lab is `solution-1-grundstruktur-des-travel-planners-erstellen`

# 1. Grundstruktur des Travel Planners erstellen

In dieser Aufgabe legen Sie den Seitenrahmen des Travel Planners und die ersten beiden Routen an.

**Ausgangslage**

- Das Root Layout `src/app/layout.tsx` mit `<html>`, `<body>`, Schriften und globalen Styles ist fertig. Sie müssen daran nichts ändern.
- Die Kopfzeile `AppHeader` liegt unter `src/components/AppHeader.tsx`.
- `src/app/page.tsx` zeigt unter <http://localhost:3000> einen Platzhalter-Text.
- Es fehlen das Layout der Route Group `(main)` und die Katalogseite `/destinations`.

Starten Sie den Entwicklungsserver mit `pnpm dev`.

## 1.1 Layout der Route Group anlegen

1. Löschen Sie den Platzhalter `src/app/page.tsx`. Die Startseite legen Sie in Teilaufgabe 1.2 in der Route Group neu an.
2. Erstellen Sie `src/app/(main)/layout.tsx` mit der Komponente `MainLayout`.
3. Binden Sie `AppHeader` ein.
4. Geben Sie den Seiteninhalt (`children`) darunter in einem `<main>`-Element aus.

**Akzeptanzkriterien**

- [ ] `src/app/page.tsx` ist gelöscht.
- [ ] `MainLayout` enthält weder `<html>` noch `<body>`.
- [ ] `src/app/layout.tsx` ist unverändert.

Unter <http://localhost:3000> erscheint jetzt eine 404-Seite. Das ist richtig so: Ein Layout ohne Seite ergibt keine Route. Das Ergebnis sehen Sie nach Teilaufgabe 1.2.

**Hinweise**

- Die Klammern in `(main)` kennzeichnen eine Route Group. Sie erscheint nicht in der URL. `src/app/page.tsx` und `src/app/(main)/page.tsx` sind deshalb beide für `/` zuständig. Bleibt der Platzhalter liegen, zeigt Next.js ihn weiter an, ohne einen Fehler zu melden.
- Die Kopfzeile gehört nicht ins Root Layout, weil Login und Registrierung später ohne sie auskommen.
- Den Alias `@/` können Sie für Importe aus `src/` verwenden.
- Dokumentation: [Layouts und Seiten](https://nextjs.org/docs/app/getting-started/layouts-and-pages), [Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)

<details>
<summary>Show solution</summary>
<p>

**/src/app/page.tsx** löschen

**/src/app/(main)/layout.tsx**

```tsx
/* Imports */
import type { ReactNode } from 'react';

import { AppHeader } from '@/components/AppHeader';

/* Component */
export default function MainLayout({ children }: { children: ReactNode }) {
  /* Render */
  return (
    <div className="flex min-h-screen flex-col">
      {/* Sprunglink für Tastaturnutzer: erst bei Fokus sichtbar */}
      <a
        href="#main-content"
        className="btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Zum Inhalt springen
      </a>

      <AppHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
    </div>
  );
}
```

Der Sprunglink und die CSS-Klassen sind eine Ergänzung und nicht Teil der Aufgabe.

</p>
</details>

## 1.2 Startseite und Katalogseite anlegen

1. Erstellen Sie die Katalogseite `src/app/(main)/destinations/(overview)/page.tsx` mit der Überschrift „Ziele entdecken“.
2. Erstellen Sie die Startseite `src/app/(main)/page.tsx`. Sie zeigt keinen eigenen Inhalt, sondern leitet mit `redirect` aus `next/navigation` auf `/destinations` weiter.

**Akzeptanzkriterien**

- [ ] `/destinations` zeigt die Kopfzeile und darunter die Überschrift „Ziele entdecken“. Alle anderen Schaltflächen in der Kopfzeile haben noch keine Funktion. Sie folgt in späteren Aufgaben.
- [ ] `/` leitet auf `/destinations` weiter, der Platzhalter-Text erscheint nicht mehr.
- [ ] Weder `(main)` noch `(overview)` erscheinen in der URL.

**Hinweise**

- `redirect('/destinations')` rufen Sie direkt in der Komponente auf. Ein `return` ist nicht nötig.
- Die Route Group `(overview)` trennt die Übersicht von der späteren Detailseite. Das nutzen Sie in Aufgabe 4 für Ladezustände und Fehlerseiten.
- Dokumentation: [page.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/page), [redirect](https://nextjs.org/docs/app/api-reference/functions/redirect)

<details>
<summary>Show solution</summary>
<p>

**/src/app/(main)/destinations/(overview)/page.tsx**

```tsx
/* Component */
export default function DestinationsPage() {
  /* Render */
  return (
    <section className="page-container py-10">
      <h1 className="mb-8 font-display text-4xl">Ziele entdecken</h1>
    </section>
  );
}
```

**/src/app/(main)/page.tsx**

```tsx
/* Imports */
import { redirect } from 'next/navigation';

/* Component */
export default function HomePage() {
  redirect('/destinations');
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/main origin/solution-1-grundstruktur-des-travel-planners-erstellen
```
