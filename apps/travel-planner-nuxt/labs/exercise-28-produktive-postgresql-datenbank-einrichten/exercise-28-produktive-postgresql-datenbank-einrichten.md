- [28. Produktive PostgreSQL-Datenbank einrichten](#28-produktive-postgresql-datenbank-einrichten)
  - [28.1 Datenbank anlegen](#281-datenbank-anlegen)
  - [28.2 Migrationen und Reiseziele einspielen](#282-migrationen-und-reiseziele-einspielen)

Bearbeitungszeit: 20 Minuten

# 28. Produktive PostgreSQL-Datenbank einrichten

In dieser Aufgabe richten Sie eine PostgreSQL-Datenbank in der Cloud ein. Sie trennt die Daten echter Benutzer von Ihren Entwicklungsdaten.

**Ausgangslage**

- Migrationen und Seed funktionieren mit der lokalen Datenbank.
- Sie haben ein Konto bei [Neon](https://neon.com). Der kostenlose Tarif genügt.
- Arbeiten Sie seit Aufgabe 9 schon mit Neon, legen Sie jetzt ein **zweites** Projekt für die Produktion an.

## 28.1 Datenbank anlegen

1. Erstellen Sie in Neon ein Projekt mit dem Namen `travel-planner`. Wählen Sie die Region Frankfurt und PostgreSQL 18.
2. Legen Sie darin die Datenbank `travel_planner` an.
3. Öffnen Sie „Connect“ und notieren Sie zwei Verbindungen in einem Passwortmanager:

   | Variable | Verbindung | Verwendung |
   | --- | --- | --- |
   | `NUXT_DATABASE_URL` | mit Pooling, Host enthält `-pooler` | Anwendung |
   | `NUXT_DATABASE_URL_UNPOOLED` | ohne Pooling | Migrationen und Seed |

4. Ersetzen Sie in beiden Adressen `sslmode=require` durch `sslmode=verify-full`. Ergänzen Sie bei `NUXT_DATABASE_URL` außerdem `&connect_timeout=15`.

**Akzeptanzkriterien**

- [ ] Beide Adressen enthalten `/travel_planner?sslmode=verify-full`.
- [ ] Die Zugangsdaten stehen weder in der `.env.example` noch in einer anderen Datei im Repository.

**Hinweise**

- Jede Instanz der Anwendung öffnet eigene Verbindungen. Der Pooler verteilt sie auf wenige Verbindungen zur Datenbank.
- Migrationen brauchen eine Sitzung, die bestehen bleibt. Der Pooler garantiert das nicht.
- Im kostenlosen Tarif pausiert die Datenbank nach einigen Minuten ohne Anfragen. Die nächste Anfrage dauert dann etwas länger.
- Dokumentation: [Sicher verbinden](https://neon.com/docs/connect/connect-securely), [Connection Pooling](https://neon.com/docs/connect/connection-pooling)

## 28.2 Migrationen und Reiseziele einspielen

Ändern Sie Ihre `.env` **nicht**. Setzen Sie die Adresse nur für das aktuelle Terminal. Bereits gesetzte Variablen haben Vorrang vor der `.env`.

1. Setzen Sie `NUXT_DATABASE_URL_UNPOOLED` in einem neuen Terminal:

   ```bash
   # macOS, Linux, Git Bash
   export NUXT_DATABASE_URL_UNPOOLED='postgresql://…'
   ```

   ```powershell
   # Windows PowerShell
   $env:NUXT_DATABASE_URL_UNPOOLED = 'postgresql://…'
   ```

2. Führen Sie Migrationen und Seed aus:

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

3. Prüfen Sie in Neon unter „Tables“, was angekommen ist.
4. Setzen Sie im selben Terminal auch `NUXT_DATABASE_URL` und starten Sie den Server mit `node --env-file=.env .output/server/index.mjs`. Registrieren Sie ein Konto.
5. Schließen Sie das Terminal.

**Akzeptanzkriterien**

- [ ] Neon enthält die Tabellen `destinations`, `users`, `wishlist`, `trips` und `suggestion_requests`.
- [ ] `destinations` enthält zwölf Reiseziele.
- [ ] Das neue Konto steht in Neon und **nicht** in Ihrer lokalen Datenbank.
- [ ] Nach dem Schließen des Terminals arbeitet `pnpm dev` wieder mit der lokalen Datenbank.

**Hinweise**

- `drizzle.config.ts` und das Seed-Skript verwenden zuerst `NUXT_DATABASE_URL_UNPOOLED` und nur ohne sie `NUXT_DATABASE_URL`.
- Auch `--env-file` überschreibt keine Variable, die im Terminal schon gesetzt ist.
- Spielen Sie in der Produktion nur Migrationen ein. `pnpm db:push` ändert Tabellen ohne Verlauf und kann Daten löschen.
- Der Seed überschreibt Änderungen an den Reisezielen. Benutzer und Wishlists fasst er nicht an.
- Erhalten Sie `ECONNREFUSED` mit `localhost`, ist die Variable in diesem Terminal nicht gesetzt.
- Prüfen Sie vor jeder Migration in der Produktion das erzeugte SQL. `DROP` und geänderte Spaltentypen können Daten löschen.
- **Prisma statt Drizzle:** `pnpm prisma:migrate` spielt vorhandene Migrationen ein, `pnpm prisma:seed` die Reiseziele.
- Dokumentation: [drizzle-kit migrate](https://orm.drizzle.team/docs/drizzle-kit-migrate)

<details>
<summary>Show solution</summary>
<p>

So sieht der Ablauf in der Windows PowerShell aus. Die Adressen sind gekürzt:

```powershell
$env:NUXT_DATABASE_URL_UNPOOLED = 'postgresql://neondb_owner:…@ep-….eu-central-1.aws.neon.tech/travel_planner?sslmode=verify-full'
pnpm db:migrate
pnpm db:seed

$env:NUXT_DATABASE_URL = 'postgresql://neondb_owner:…@ep-…-pooler.eu-central-1.aws.neon.tech/travel_planner?sslmode=verify-full&connect_timeout=15'
node --env-file=.env .output/server/index.mjs
```

</p>
</details>
