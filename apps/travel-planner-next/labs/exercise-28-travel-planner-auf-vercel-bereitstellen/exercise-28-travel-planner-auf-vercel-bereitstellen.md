- [28. Travel Planner auf Vercel bereitstellen](#28-travel-planner-auf-vercel-bereitstellen)
  - [28.1 Projekt vorbereiten](#281-projekt-vorbereiten)
  - [28.2 Auf Vercel veröffentlichen](#282-auf-vercel-veröffentlichen)
  - [28.3 Vorschau und Rollback](#283-vorschau-und-rollback)

Bearbeitungszeit: 30 Minuten

The solution branch for the whole lab is `solution-28-travel-planner-auf-vercel-bereitstellen`

# 28. Travel Planner auf Vercel bereitstellen

In dieser Aufgabe veröffentlichen Sie den Travel Planner auf Vercel. Jeder Push erzeugt danach automatisch eine neue Version.

**Ausgangslage**

- Die Datenbank bei Neon enthält alle Tabellen und Reiseziele.
- Der Travel Planner liegt in einem eigenen Repository auf GitHub, der Hauptbranch heißt `main`.
- Sie haben ein Konto bei [Vercel](https://vercel.com). Der kostenlose Tarif genügt.

## 28.1 Projekt vorbereiten

1. Die Vorschaukarte einer Detailseite verweist noch auf `http://localhost:3000`. Lesen Sie in `src/app/layout.tsx` die Adresse aus der Variablen `SITE_URL`. Ist sie nicht gesetzt, überlassen Sie die Adresse Next.js.
2. Tragen Sie in der `package.json` Ihre Version von pnpm als `packageManager` ein:

   ```bash
   pnpm pkg set packageManager="pnpm@$(pnpm --version)"
   ```

3. Ergänzen Sie `SITE_URL` auskommentiert in der `.env.example`.
4. Führen Sie `pnpm build` aus, committen Sie und übertragen Sie alles auf GitHub.

**Akzeptanzkriterien**

- [ ] `pnpm build` läuft ohne Fehler durch.
- [ ] `git ls-files .env` gibt nichts aus.
- [ ] `package.json` enthält eine genaue Version wie `pnpm@11.2.0`.

**Hinweise**

- Liefert `metadataBase` den Wert `undefined`, verwendet Next.js auf Vercel die Adresse des Deployments und lokal `http://localhost:3000`.
- War die `.env` schon einmal in Git, genügt Löschen nicht. Ändern Sie dann alle Zugangsdaten darin.
- Der Befehl in Schritt 2 funktioniert auch in der PowerShell.

<details>
<summary>Show solution</summary>
<p>

**/src/app/layout.tsx**

```diff
   },
   description: 'Reiseziele entdecken und auf der eigenen Wishlist sammeln.',
-  // Basis für relative URLs, z. B. in openGraph
-  metadataBase: new URL('http://localhost:3000'),
+  // Basis für relative URLs, z. B. in openGraph; ohne SITE_URL setzt Next.js sie selbst
+  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
   // Gilt für Seiten ohne eigenes openGraph; ein openGraph der Seite ersetzt es vollständig
   openGraph: {
```

**/.env.example** (Ergänzung)

```bash
# Öffentliche Adresse der Anwendung, zum Beispiel für Vorschaukarten
#SITE_URL=https://travel-planner.example
```

</p>
</details>

## 28.2 Auf Vercel veröffentlichen

1. Wählen Sie im Dashboard von Vercel „Add New“ und „Project“. Verbinden Sie GitHub und importieren Sie Ihr Repository.
2. Öffnen Sie noch **vor** dem ersten Deployment die Umgebungsvariablen und tragen Sie ein:

   | Variable | Wert |
   | --- | --- |
   | `DATABASE_URL` | Neon, mit Pooling |
   | `SESSION_SECRET` | **neues** Geheimnis, nicht das aus Ihrer `.env` |
   | `AI_PROVIDER` | `rules` |
   | `ENABLE_EXPERIMENTAL_COREPACK` | `1` |

   Soll ein Sprachmodell die Vorschläge machen, setzen Sie `AI_PROVIDER` auf `llm` und ergänzen `AI_VENDOR`, `AI_MODEL`, `AI_DAILY_LIMIT` sowie den Schlüssel des Anbieters: `GOOGLE_GENERATIVE_AI_API_KEY` oder `OPENAI_API_KEY`.

3. Starten Sie das Deployment und lesen Sie währenddessen das Build-Log.
4. Prüfen Sie die veröffentlichte Anwendung: Katalog, Registrierung, Wishlist, eine Reise und KI-Vorschläge.
5. Legen Sie die Region der Functions auf Frankfurt (`fra1`) und veröffentlichen Sie neu.

**Akzeptanzkriterien**

- [ ] Die Adresse mit `.vercel.app` zeigt zwölf Reiseziele.
- [ ] Registrierung und Login funktionieren über HTTPS.
- [ ] Das Build-Log nennt die Version von pnpm aus Ihrer `package.json`.
- [ ] Im Quelltext einer Detailseite beginnt `og:image` mit `https://`.

**Hinweise**

- Die Einstellungen für Framework, Build und Ausgabe erkennt Vercel selbst. Ändern Sie sie nicht.
- Ohne `packageManager` und `ENABLE_EXPERIMENTAL_COREPACK` wählt Vercel die Version nach dem Format der Lockdatei. Das ist dann pnpm 9 oder 10.
- `DIRECT_URL` braucht nur, wer Migrationen ausführt. Hier starten Sie sie wie in Aufgabe 27 selbst, immer **bevor** der neue Code online geht. Soll Vercel sie beim Build ausführen, tragen Sie `DIRECT_URL` ebenfalls ein.
- Liegen Functions und Datenbank in verschiedenen Regionen, dauert jede Abfrage deutlich länger.
- Eine geänderte Variable wirkt erst nach einem neuen Deployment.
- Dokumentation: [Umgebungsvariablen](https://vercel.com/docs/environment-variables), [Package Manager](https://vercel.com/docs/package-managers)

## 28.3 Vorschau und Rollback

1. Legen Sie in Neon einen Branch `preview` nur mit dem Schema an. Spielen Sie dort die Reiseziele ein.
2. Tragen Sie in Vercel für die Umgebung „Preview“ eine eigene `DATABASE_URL` und ein eigenes `SESSION_SECRET` ein.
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
git diff origin/solution-24-suchkomponente-automatisiert-testen origin/solution-28-travel-planner-auf-vercel-bereitstellen
```
