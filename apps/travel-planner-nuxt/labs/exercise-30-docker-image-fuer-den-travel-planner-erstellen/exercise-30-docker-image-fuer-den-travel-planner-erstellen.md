- [30. Docker-Image für den Travel Planner erstellen](#30-docker-image-für-den-travel-planner-erstellen)
  - [30.1 Ausgabe von Nitro ansehen](#301-ausgabe-von-nitro-ansehen)
  - [30.2 Dockerfile erstellen](#302-dockerfile-erstellen)
  - [30.3 Container starten](#303-container-starten)

Bearbeitungszeit: 30 Minuten

# 30. Docker-Image für den Travel Planner erstellen

In dieser Aufgabe verpacken Sie den Travel Planner in ein Docker-Image. Damit läuft er auf jedem Server mit Docker, unabhängig von Vercel.

**Ausgangslage**

- `pnpm build` läuft ohne Datenbank und ohne `.env` durch.
- Docker ist installiert und gestartet.
- In der `package.json` steht `packageManager` mit einer genauen Version von pnpm.

## 30.1 Ausgabe von Nitro ansehen

1. Löschen Sie den Ordner `.output` und erstellen Sie einen neuen Build.
2. Kopieren Sie nur den Ordner `.output` an einen Ort außerhalb des Projekts und starten Sie dort `node .output/server/index.mjs`.
3. Überlegen Sie: Welche Dateien und Ordner Ihres Projekts braucht das Image zur Laufzeit?

**Akzeptanzkriterien**

- [ ] Der Server startet auch ohne `node_modules` und ohne Quellcode.
- [ ] `.output/server/package.json` ist vorhanden, eine `.env` nicht.

**Hinweise**

- Der Katalog zeigt dort einen Fehler, weil die Adresse der Datenbank fehlt. Das ist in Ordnung.
- Nitro kopiert nur die Pakete, die der Server wirklich verwendet.
- Dokumentation: [Ordner .output](https://nuxt.com/docs/4.x/directory-structure/output)

## 30.2 Dockerfile erstellen

1. Erstellen Sie eine `.dockerignore`. Sie schließt Abhängigkeiten, Build-Ausgaben, Testergebnisse, Git und alle Dateien mit Zugangsdaten aus.
2. Erstellen Sie ein `Dockerfile` mit zwei Stufen:
   - `builder` installiert die Abhängigkeiten mit pnpm und erstellt den Build.
   - `runner` enthält nur `.output`.
3. Kopieren Sie `package.json` und die Lockdatei **vor** dem Quellcode. So installiert Docker die Abhängigkeiten nur neu, wenn sie sich ändern.
4. Der Server läuft als Benutzer `node`, nicht als `root`.
5. Bauen Sie das Image:

   ```bash
   docker build -t travel-planner .
   ```

**Akzeptanzkriterien**

- [ ] Der Build gelingt. Ein zweiter Build nach einer Änderung an einer Überschrift überspringt `pnpm install` (`CACHED`).
- [ ] `docker run --rm travel-planner id -un` gibt `node` aus.
- [ ] `docker run --rm travel-planner ls -a` zeigt `.output`, aber weder Quellcode noch `.env`.
- [ ] `docker image ls travel-planner` zeigt ein Image, das nur wenig größer ist als `node:24-bookworm-slim`.

**Hinweise**

- `pnpm install` führt nach der Installation das Skript `postinstall` aus, hier `nuxt prepare`. In dieser Stufe fehlt der Quellcode noch. Mit `--ignore-scripts` überspringen Sie es, `nuxt build` holt alles Nötige nach.
- `corepack enable` stellt pnpm in der Version aus der `package.json` bereit. Ab Node.js 25 gehört Corepack nicht mehr dazu. Dort installieren Sie pnpm mit `npm install -g pnpm`.
- Der Build lädt die Schriften aus dem Internet. Hinter einem Proxy braucht Docker dafür Zugang.
- Übergeben Sie Zugangsdaten nie mit `ARG` oder `ENV` beim Build. Sie bleiben im Image lesbar.
- Dokumentation: [Node.js-Server mit Nitro](https://v2.nitro.build/deploy/runtimes/node), [Mehrstufige Builds](https://docs.docker.com/build/building/multi-stage/)

<details>
<summary>Show solution</summary>
<p>

**/Dockerfile**

```dockerfile
FROM node:24-bookworm-slim AS builder
WORKDIR /app
RUN corepack enable

# Zuerst nur die Abhängigkeiten: Diese Schicht bleibt bei Codeänderungen im Cache
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* ./
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY . .
RUN pnpm build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder --chown=node:node /app/.output ./.output

USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

**/.dockerignore**

```text
node_modules
.nuxt
.output
.data
.git
.env*
!.env.example
test-output
test-results
playwright-report
```

</p>
</details>

## 30.3 Container starten

1. Starten Sie den Container. Der Name `host.docker.internal` führt aus dem Container zur Datenbank auf Ihrem Rechner:

   ```bash
   docker run --rm --name travel-planner -p 3001:3000 \
     --add-host=host.docker.internal:host-gateway \
     -e NUXT_DATABASE_URL=postgresql://travel_planner:travel_planner@host.docker.internal:5432/travel_planner \
     -e NUXT_APP_SECRET=nur-fuer-den-lokalen-test-0123456789 \
     -e NUXT_AI_PROVIDER=rules \
     travel-planner
   ```

2. Öffnen Sie `http://localhost:3001` und melden Sie sich an.
3. Beenden Sie den Container mit `docker stop travel-planner` in einem zweiten Terminal.
4. Starten Sie ihn noch einmal ohne `NUXT_DATABASE_URL`. Was zeigt der Browser, was steht im Terminal?

**Akzeptanzkriterien**

- [ ] Katalog, Login und Wishlist funktionieren unter Port 3001.
- [ ] Ohne `NUXT_DATABASE_URL` zeigt der Katalog eine Fehlermeldung, und im Terminal steht `ECONNREFUSED`.

**Hinweise**

- `localhost` meint im Container den Container selbst, nicht Ihren Rechner.
- In der PowerShell schreiben Sie den Befehl in eine Zeile oder ersetzen `\` am Zeilenende durch einen Backtick.
- Arbeiten Sie mit Neon, übergeben Sie die Adresse aus Aufgabe 9. Dann brauchen Sie `--add-host` nicht.
- Unter Linux ohne Docker Desktop erreicht der Container die Datenbank so nicht, weil sie nur auf `127.0.0.1` lauscht. Ersetzen Sie dort `-p` und `--add-host` durch `--network host -e PORT=3001`, und verwenden Sie `localhost` in der Adresse.
