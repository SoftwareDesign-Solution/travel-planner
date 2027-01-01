- [30. Travel Planner mit Docker Compose bereitstellen](#30-travel-planner-mit-docker-compose-bereitstellen)
  - [30.1 Zustand der Anwendung melden](#301-zustand-der-anwendung-melden)
  - [30.2 Services ergänzen](#302-services-ergänzen)
  - [30.3 Starten, prüfen und sichern](#303-starten-prüfen-und-sichern)

Bearbeitungszeit: 40 Minuten

The solution branch for the whole lab is `solution-30-travel-planner-mit-docker-compose-bereitstellen`

# 30. Travel Planner mit Docker Compose bereitstellen

In dieser Aufgabe starten Sie Datenbank, Migrationen und Travel Planner gemeinsam mit einem Befehl.

**Ausgangslage**

- Das `Dockerfile` hat die Stufen `builder` und `runner`.
- Die `docker-compose.yaml` aus Aufgabe 6 startet bisher nur die Datenbank `db`.
- `SESSION_SECRET` steht in Ihrer `.env`.
- Arbeiten Sie bisher mit Neon, legen Sie die `docker-compose.yaml` jetzt mit dem Service `db` aus der Lösung zu 30.2 an.

## 30.1 Zustand der Anwendung melden

Docker soll erkennen, ob der Travel Planner wirklich arbeitet, nicht nur, ob der Prozess läuft.

1. Erstellen Sie den Endpunkt `GET /api/health`. Er führt die Abfrage `SELECT 1` aus.
2. Bei Erfolg liefert er `{ "status": "ok" }`, bei einem Datenbankfehler den Status 503 und `{ "status": "error" }`.
3. Der Endpunkt prüft die Datenbank bei jeder Anfrage neu.

**Akzeptanzkriterien**

- [ ] `http://localhost:3000/api/health` liefert den Status 200.
- [ ] Nach `docker compose stop db` liefert er den Status 503. Die Antwort nennt keine technischen Einzelheiten.

**Hinweise**

- `await connection()` aus `next/server` sorgt dafür, dass der Handler nie beim Build ausgeführt wird.
- Mit dem Operator `sql` aus `drizzle-orm` und `db.execute(…)` schicken Sie eigenes SQL.
- `/api/destinations` eignet sich nicht für die Prüfung, weil das Ergebnis zwischengespeichert ist.

<details>
<summary>Show solution</summary>
<p>

**/src/app/api/health/route.ts**

```ts
/* Imports */
import { sql } from 'drizzle-orm';
import { connection } from 'next/server';

import { db } from '@/db/drizzle/client';

export async function GET(): Promise<Response> {
  // Bei jeder Anfrage prüfen, nie zwischenspeichern
  await connection();
  try {
    await db.execute(sql`SELECT 1`);
    return Response.json({ status: 'ok' });
  } catch (error) {
    console.error(error);
    return Response.json({ status: 'error' }, { status: 503 });
  }
}
```

</p>
</details>

## 30.2 Services ergänzen

Erweitern Sie die vorhandene `docker-compose.yaml`. Der Service `db` bleibt unverändert.

1. `migrate` baut die Stufe `builder` und führt `pnpm db:migrate` aus. Er wartet, bis die Datenbank bereit ist, und beendet sich danach.
2. `app` baut die Stufe `runner` und ist unter Port 3000 erreichbar. Er startet erst, wenn die Migrationen erfolgreich waren.
3. Beide erreichen die Datenbank unter dem Hostnamen `db`.
4. `app` liest `SESSION_SECRET` aus der `.env`. Fehlt der Wert, bricht Compose mit einer Meldung ab.
5. Ergänzen Sie für `app` einen Healthcheck, der `/api/health` abfragt.
6. Geben Sie `migrate` und `app` das Profil `app`. So startet `docker compose up -d` weiterhin nur die Datenbank für die Entwicklung.

**Akzeptanzkriterien**

- [ ] `docker compose config --quiet` meldet keinen Fehler.
- [ ] `docker compose up -d` startet nur `db`.
- [ ] Die `.env` steht nicht in Git.

**Hinweise**

- Im Netzwerk von Compose heißt jeder Service wie sein Eintrag. `localhost` wäre der Container selbst.
- `service_healthy` wartet auf den Healthcheck, `service_completed_successfully` auf ein fehlerfreies Ende.
- Compose liest die `.env` im selben Ordner automatisch, aber nur, um Werte wie `${SESSION_SECRET}` einzusetzen. Im Container ist die Datei nicht vorhanden.
- Das Passwort der Datenbank steht hier im Klartext, weil es nur lokal gilt. Auf einem Server gehört es in die `.env` oder in ein Compose-Secret, und der Port 5432 bleibt geschlossen.
- Dokumentation: [Startreihenfolge](https://docs.docker.com/compose/how-tos/startup-order/), [Profile](https://docs.docker.com/compose/how-tos/profiles/)

<details>
<summary>Show solution</summary>
<p>

**/docker-compose.yaml**

```yaml
name: travel-planner

services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: travel_planner
      POSTGRES_USER: travel_planner
      POSTGRES_PASSWORD: travel_planner
    ports:
      - '127.0.0.1:5432:5432'
    volumes:
      - travel:/var/lib/postgresql
    healthcheck:
      test: ['CMD', 'pg_isready', '-h', '127.0.0.1', '-U', 'travel_planner', '-d', 'travel_planner']
      interval: 3s
      timeout: 5s
      retries: 20

  # Führt die Migrationen einmal aus und beendet sich
  migrate:
    profiles: ['app']
    build:
      context: .
      target: builder
    command: ['pnpm', 'db:migrate']
    environment:
      DATABASE_URL: postgresql://travel_planner:travel_planner@db:5432/travel_planner
    depends_on:
      db:
        condition: service_healthy
    restart: 'no'

  app:
    profiles: ['app']
    build:
      context: .
      target: runner
    ports:
      - '3000:3000'
    environment:
      DATABASE_URL: postgresql://travel_planner:travel_planner@db:5432/travel_planner
      SESSION_SECRET: ${SESSION_SECRET:?SESSION_SECRET fehlt in der .env}
      AI_PROVIDER: rules
    depends_on:
      migrate:
        condition: service_completed_successfully
    healthcheck:
      test:
        - 'CMD'
        - 'node'
        - '-e'
        - "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s
    restart: unless-stopped

volumes:
  travel:
```

</p>
</details>

## 30.3 Starten, prüfen und sichern

1. Beenden Sie `pnpm dev` und starten Sie alles:

   ```bash
   docker compose --profile app up -d --build
   docker compose --profile app ps -a
   ```

2. Spielen Sie bei einer neuen Datenbank die Reiseziele ein:

   ```bash
   docker compose --profile app run --rm migrate pnpm db:seed
   ```

3. Registrieren Sie ein Konto und merken Sie ein Reiseziel. Prüfen Sie, ob die Daten `docker compose --profile app down` und einen Neustart überstehen.
4. Sichern Sie die Datenbank in eine Datei auf Ihrem Rechner:

   ```bash
   docker compose exec db pg_dump -U travel_planner -d travel_planner -Fc -f /tmp/backup.dump
   docker compose cp db:/tmp/backup.dump ./backup.dump
   ```

5. Beenden Sie alles mit `docker compose --profile app down`.

**Akzeptanzkriterien**

- [ ] `migrate` hat den Status `Exited (0)`, `db` und `app` sind `healthy`.
- [ ] Konto und Wishlist sind nach dem Neustart noch da.
- [ ] `backup.dump` ist nicht leer und steht nicht in Git.

**Hinweise**

- `docker compose --profile app logs app` zeigt die Ausgaben der Anwendung, `logs migrate` die der Migrationen.
- `docker compose down -v` löscht auch das Volume und damit alle Daten.
- Der Name des Volumes ist derselbe wie in Aufgabe 6. Haben Sie dort schon Daten angelegt, sind sie hier vorhanden.
- Auf einem öffentlichen Server gehört ein Reverse Proxy mit HTTPS davor. Ohne HTTPS überträgt der Browser das Session-Cookie nicht.
- Dokumentation: [pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-29-docker-image-fuer-den-travel-planner-erstellen origin/solution-30-travel-planner-mit-docker-compose-bereitstellen
```
