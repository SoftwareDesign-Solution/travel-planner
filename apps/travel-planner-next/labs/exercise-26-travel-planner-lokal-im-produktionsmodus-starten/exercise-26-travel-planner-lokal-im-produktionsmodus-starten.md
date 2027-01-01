- [26. Travel Planner lokal im Produktionsmodus starten](#26-travel-planner-lokal-im-produktionsmodus-starten)
  - [26.1 Produktionsbuild erstellen und lesen](#261-produktionsbuild-erstellen-und-lesen)
  - [26.2 Im Produktionsmodus starten](#262-im-produktionsmodus-starten)

Bearbeitungszeit: 25 Minuten

# 26. Travel Planner lokal im Produktionsmodus starten

In dieser Aufgabe bauen Sie den Travel Planner für die Produktion und starten ihn lokal. Sie sehen, was sich gegenüber dem Entwicklungsmodus ändert.

**Ausgangslage**

- Alle Tests laufen durch.
- Die lokale Datenbank ist gestartet, `pnpm dev` ist beendet.

## 26.1 Produktionsbuild erstellen und lesen

1. Führen Sie alle Prüfungen nacheinander aus. Bricht ein Befehl ab, beheben Sie den Fehler zuerst:

   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```

2. Sehen Sie sich die Liste der Routen am Ende des Builds an und füllen Sie die Tabelle aus:

   | Route | Zeichen | Warum? |
   | --- | --- | --- |
   | `/destinations` |  |  |
   | `/wishlist` |  |  |
   | `/api/suggestions` |  |  |

3. Stoppen Sie die Datenbank mit `docker compose stop db` und wiederholen Sie den Build. Starten Sie sie danach mit `docker compose start db` wieder.

**Akzeptanzkriterien**

- [ ] Alle vier Befehle laufen ohne Fehler durch.
- [ ] Sie können die Zeichen `◐` und `ƒ` erklären.
- [ ] Der Build gelingt auch ohne Datenbank, und Sie wissen, warum.

**Hinweise**

- `next build` prüft Typen, aber seit Next.js 16 nicht mehr die Lint-Regeln. Deshalb steht `pnpm lint` extra in der Liste.
- Bei einem unklaren Fehler beim Vorbereiten der Seiten hilft `pnpm exec next build --debug-prerender`. Stellen Sie so einen Build nie bereit.
- Dokumentation: [next build](https://nextjs.org/docs/app/api-reference/cli/next#next-build-options)

<details>
<summary>Show solution</summary>
<p>

| Route | Zeichen | Warum? |
| --- | --- | --- |
| `/destinations` | `◐` | Der Rahmen mit Ladeanzeige entsteht beim Build. Header und Katalog brauchen Session und Suchparameter und kommen bei der Anfrage. |
| `/wishlist` | `◐` | Wie der Katalog. Persönliche Daten stehen nie im vorbereiteten Teil. |
| `/api/suggestions` | `ƒ` | Ein Endpunkt, der bei jeder Anfrage läuft. |

Der Build braucht keine Datenbank: Alle Abfragen stehen hinter `searchParams`, `params` oder der Session. Diese Werte gibt es erst bei der Anfrage. Der Datenbank-Client verbindet sich außerdem erst bei der ersten Abfrage.

</p>
</details>

## 26.2 Im Produktionsmodus starten

1. Starten Sie den Travel Planner mit `pnpm start`. Prüfen Sie Katalog, Login, Wishlist und eine Reise.
2. Ändern Sie eine Überschrift im Quellcode und laden Sie die Seite neu. Was passiert?
3. Vergleichen Sie, was Besucher bei einem Fehler sehen. Stoppen Sie die Datenbank, starten Sie `pnpm start` neu und öffnen Sie `/destinations`. Wiederholen Sie das mit `pnpm dev`.
4. Starten Sie die Datenbank wieder. Setzen Sie in der `.env` vor `SESSION_SECRET` ein `#` und starten Sie nur `pnpm start` neu, ohne neuen Build. Öffnen Sie den Katalog.
5. Machen Sie die Änderungen aus den Schritten 2 und 4 rückgängig.

**Akzeptanzkriterien**

- [ ] Login, Wishlist und Reisen funktionieren im Produktionsmodus.
- [ ] In den Entwicklertools steht beim Cookie `travel_planner_session` jetzt auch bei `Secure` ein Haken.
- [ ] Bei einem Datenbankfehler zeigt der Browser in der Produktion weder SQL noch Quellcode.
- [ ] Ohne `SESSION_SECRET` erscheint „Der Travel Planner ist momentan nicht verfügbar“. Im Terminal steht die Ursache.

**Hinweise**

- `pnpm start` verwendet den letzten Build. Änderungen am Quellcode brauchen einen neuen Build, Änderungen an Umgebungsvariablen auf dem Server nur einen Neustart.
- Variablen mit `NEXT_PUBLIC_` sind eine Ausnahme. Next.js schreibt ihren Wert beim Build fest in die Dateien für den Browser.
- Cookies mit `Secure` überträgt der Browser nur über HTTPS. Für `localhost` machen Chrome, Edge und Firefox eine Ausnahme. Unter der IP-Adresse Ihres Rechners klappt der Login deshalb nicht.
- Der Katalog bleibt für Stunden zwischengespeichert. Darum müssen Sie den Server in Schritt 3 neu starten, sonst sehen Sie keinen Fehler.
- Dokumentation: [Produktion: Checkliste](https://nextjs.org/docs/app/guides/production-checklist)

<details>
<summary>Show solution</summary>
<p>

| | `pnpm dev` | `pnpm start` |
| --- | --- | --- |
| Änderung am Quellcode | sofort sichtbar | erst nach neuem Build |
| Fehler auf dem Server | Overlay mit Ursache und Quellcode | allgemeine Meldung, Ursache nur im Terminal |
| Session-Cookie | ohne `Secure` | mit `Secure` |
| Umgebungsvariablen auf dem Server | beim Start gelesen | beim Start gelesen |

</p>
</details>
