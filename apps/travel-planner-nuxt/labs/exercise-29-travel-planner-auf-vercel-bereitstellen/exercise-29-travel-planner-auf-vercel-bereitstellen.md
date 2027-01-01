- [29. Travel Planner auf Vercel bereitstellen](#29-travel-planner-auf-vercel-bereitstellen)
  - [29.1 Projekt vorbereiten](#291-projekt-vorbereiten)
  - [29.2 Auf Vercel veröffentlichen](#292-auf-vercel-veröffentlichen)
  - [29.3 Vorschau und Rollback testen](#293-vorschau-und-rollback-testen)

Bearbeitungszeit: 30 Minuten

The solution branch for the whole lab is `solution-29-travel-planner-auf-vercel-bereitstellen`

# 29. Travel Planner auf Vercel bereitstellen

In dieser Aufgabe veröffentlichen Sie den Travel Planner auf Vercel. Jeder Push erzeugt danach automatisch eine neue Version.

**Ausgangslage**

- Die Datenbank bei Neon enthält alle Tabellen und Reiseziele.
- Der Travel Planner liegt in einem eigenen Repository auf GitHub, der Hauptbranch heißt `main`.
- Sie haben ein Konto bei [Vercel](https://vercel.com). Der kostenlose Tarif genügt.

## 29.1 Projekt vorbereiten

1. Prüfen Sie, dass in der `package.json` unter `packageManager` eine genaue Version von pnpm steht.
2. Ergänzen Sie in der `nuxt.config.ts` bei der Regel für `/api/destinations` den Wert `isr: 60`. Er ist für Vercel bestimmt.
3. Prüfen Sie, dass keine Zugangsdaten in Git liegen.
4. Führen Sie `pnpm build` aus, committen Sie und übertragen Sie alles auf GitHub.

**Akzeptanzkriterien**

- [ ] `pnpm build` läuft ohne Fehler durch.
- [ ] `git ls-files .env` gibt nichts aus.
- [ ] `package.json` enthält eine genaue Version wie `pnpm@11.2.0`.
- [ ] Der Ordner `server/db/drizzle/migrations` liegt auf GitHub.

**Hinweise**

- Lokal hält der Server Antworten im Arbeitsspeicher (`swr`). Vercel verwendet dafür seinen eigenen Cache und wertet `isr` aus. Steht dort nur `swr`, gilt die Antwort bis zum nächsten Deployment, und geänderte Preise erscheinen nicht.
- War die `.env` schon einmal in Git, genügt Löschen nicht. Ändern Sie dann alle Zugangsdaten darin.
- Dokumentation: [Nuxt auf Vercel](https://vercel.com/docs/frameworks/full-stack/nuxt)

<details>
<summary>Show solution</summary>
<p>

**/nuxt.config.ts**

```diff
     // Öffentlicher Katalog: 60 Sekunden aus dem Zwischenspeicher, danach im Hintergrund erneuern
     '/api/destinations': {
       swr: 60,
+      // Vercel wertet `isr` aus; aus `swr` allein würde dort „bis zum nächsten Deployment“
+      isr: 60,
     },
   },
   compatibilityDate: '2026-12-01',
```

</p>
</details>

## 29.2 Auf Vercel veröffentlichen

1. Wählen Sie im Dashboard von Vercel „Add New“ und „Project“. Verbinden Sie GitHub und importieren Sie Ihr Repository.
2. Öffnen Sie noch **vor** dem ersten Deployment die Umgebungsvariablen und tragen Sie ein:

   | Variable | Wert |
   | --- | --- |
   | `NUXT_DATABASE_URL` | Neon, mit Pooling |
   | `NUXT_APP_SECRET` | **neues** Geheimnis, nicht das aus Ihrer `.env` |
   | `NUXT_AI_PROVIDER` | `rules` |
   | `ENABLE_EXPERIMENTAL_COREPACK` | `1` |

   Soll ein Sprachmodell die Vorschläge machen, setzen Sie `NUXT_AI_PROVIDER` auf `llm` und ergänzen `NUXT_AI_VENDOR`, `NUXT_AI_MODEL`, `NUXT_AI_DAILY_LIMIT` sowie den Schlüssel des Anbieters.

3. Starten Sie das Deployment und lesen Sie währenddessen das Build-Log.
4. Prüfen Sie die veröffentlichte Anwendung: Katalog, Registrierung, Wishlist, eine Reise und KI-Vorschläge.
5. Legen Sie die Region der Functions auf Frankfurt (`fra1`) und veröffentlichen Sie neu.

**Akzeptanzkriterien**

- [ ] Die Adresse mit `.vercel.app` zeigt zwölf Reiseziele.
- [ ] Registrierung und Login funktionieren über HTTPS.
- [ ] Das Build-Log nennt die Version von pnpm aus Ihrer `package.json`.

**Hinweise**

- Die Einstellungen für Framework, Build und Ausgabe erkennt Vercel selbst. Nitro wählt auf Vercel automatisch das passende Preset. Ändern Sie nichts daran.
- Ohne `packageManager` und `ENABLE_EXPERIMENTAL_COREPACK` wählt Vercel die Version von pnpm nach dem Format der Lockdatei.
- Die direkte Verbindung `NUXT_DATABASE_URL_UNPOOLED` braucht nur, wer Migrationen ausführt. Hier starten Sie sie wie in Aufgabe 28 selbst, immer **bevor** der neue Code online geht.
- Liegen Functions und Datenbank in verschiedenen Regionen, dauert jede Abfrage deutlich länger.
- Eine geänderte Variable wirkt erst nach einem neuen Deployment.
- Dokumentation: [Nuxt auf Vercel](https://vercel.com/docs/frameworks/full-stack/nuxt), [Umgebungsvariablen](https://vercel.com/docs/environment-variables), [Package Manager](https://vercel.com/docs/package-managers)

## 29.3 Vorschau und Rollback testen

1. Legen Sie in Neon einen Branch `preview` nur mit dem Schema an. Spielen Sie dort die Reiseziele ein.
2. Tragen Sie in Vercel für die Umgebung „Preview“ eine eigene `NUXT_DATABASE_URL` und ein eigenes `NUXT_APP_SECRET` ein.
3. Ändern Sie auf einem neuen Git-Branch eine Überschrift und erstellen Sie einen Pull Request. Prüfen Sie die Vorschau.
4. Übernehmen Sie den Pull Request in `main` und prüfen Sie die Produktion.
5. Setzen Sie die Produktion mit „Instant Rollback“ auf die vorherige Version zurück.

**Akzeptanzkriterien**

- [ ] Der Pull Request zeigt den Link zur Vorschau.
- [ ] Ein Konto aus der Vorschau gibt es in der Produktion nicht.
- [ ] Nach dem Rollback erscheint wieder die alte Überschrift.

**Hinweise**

- Ein normaler Branch in Neon enthält auch die Daten. Für Vorschauen sollen echte Benutzerdaten nicht kopiert werden.
- Ein Rollback setzt nur den Code zurück, nicht die Datenbank. Neue Migrationen müssen deshalb auch mit der vorherigen Version funktionieren.
- Nach einem Rollback veröffentlicht Vercel neue Commits nicht mehr automatisch in der Produktion. Heben Sie das im Dashboard wieder auf.
- Dokumentation: [Instant Rollback](https://vercel.com/docs/instant-rollback), [Neon Branches](https://neon.com/docs/guides/branching-intro)

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-25-suchkomponente-automatisiert-testen origin/solution-29-travel-planner-auf-vercel-bereitstellen
```
