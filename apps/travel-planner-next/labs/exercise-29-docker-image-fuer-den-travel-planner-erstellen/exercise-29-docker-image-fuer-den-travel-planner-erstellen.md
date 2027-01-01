- [29. Docker-Image für den Travel Planner erstellen](#29-docker-image-für-den-travel-planner-erstellen)
  - [29.1 Eigenständige Ausgabe aktivieren](#291-eigenständige-ausgabe-aktivieren)
  - [29.2 Dockerfile erstellen](#292-dockerfile-erstellen)
  - [29.3 Container starten](#293-container-starten)

Bearbeitungszeit: 35 Minuten

The solution branch for the whole lab is `solution-29-docker-image-fuer-den-travel-planner-erstellen`

# 29. Docker-Image für den Travel Planner erstellen

In dieser Aufgabe verpacken Sie den Travel Planner in ein Docker-Image. Damit läuft er auf jedem Server mit Docker, unabhängig von Vercel.

**Ausgangslage**

- `pnpm build` läuft ohne Datenbank und ohne `.env` durch.
- Docker ist installiert und gestartet.
- In der `package.json` steht `packageManager` mit einer genauen Version von pnpm.

## 29.1 Eigenständige Ausgabe aktivieren

1. Setzen Sie in `next.config.js` die Option `output` auf `'standalone'` und erstellen Sie einen neuen Build.
2. Sehen Sie sich `.next/standalone` an. Vergleichen Sie die Größe mit Ihrem Ordner `node_modules`.

**Akzeptanzkriterien**

- [ ] `.next/standalone` enthält `server.js` und einen kleinen Ordner `node_modules`.

**Hinweise**

- Next.js kopiert nur die Dateien, die der Server zur Laufzeit braucht.
- Eine lokale `.env` kopiert der Build mit in diesen Ordner. Geben Sie ihn deshalb nie weiter.
- `public` und `.next/static` fehlen in der Ausgabe. Sie kopieren sie in 29.2 selbst.
- Dokumentation: [output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)

<details>
<summary>Show solution</summary>
<p>

**/next.config.js**

```diff
 /** @type {import('next').NextConfig} */
 const nextConfig = {
+  // Eigenständige Ausgabe für das Docker-Image
+  output: 'standalone',
 
   // See: https://nextjs.org/docs/app/api-reference/config/next-config-js
```

</p>
</details>

## 29.2 Dockerfile erstellen

1. Erstellen Sie eine `.dockerignore`. Sie schließt Abhängigkeiten, Build-Ausgaben, Testergebnisse, Git und alle Dateien mit Zugangsdaten aus.
2. Erstellen Sie ein `Dockerfile` mit zwei Stufen:
   - `builder` installiert die Abhängigkeiten mit pnpm und erstellt den Build.
   - `runner` enthält nur die eigenständige Ausgabe, `.next/static` und `public`.
3. Kopieren Sie `package.json` und die Lockdatei **vor** dem Quellcode. So installiert Docker die Abhängigkeiten nur neu, wenn sie sich ändern.
4. Der Server läuft als Benutzer `node`, nicht als `root`. Er ist von außerhalb des Containers erreichbar.
5. Bauen Sie das Image:

   ```bash
   docker build -t travel-planner .
   ```

**Akzeptanzkriterien**

- [ ] Der Build gelingt. Ein zweiter Build nach einer Änderung an einer Überschrift überspringt `pnpm install` (`CACHED`).
- [ ] `docker run --rm travel-planner id -un` gibt `node` aus.
- [ ] `docker run --rm travel-planner ls -a` zeigt `server.js`, aber keine `.env`.
- [ ] `docker image ls travel-planner` zeigt ein deutlich kleineres Image als der Ordner `node_modules` plus Node.js.

**Hinweise**

- `corepack enable` stellt pnpm in der Version aus der `package.json` bereit. Ab Node.js 25 gehört Corepack nicht mehr dazu. Dort installieren Sie pnpm mit `npm install -g pnpm`.
- Docker setzt `HOSTNAME` auf die Kennung des Containers. Mit `HOSTNAME=0.0.0.0` lauscht der Server auf allen Adressen.
- Gibt es in Ihrem Projekt eine `pnpm-workspace.yaml`, gehört sie zu den Dateien vor `pnpm install`. pnpm 11 liest daraus, welche Pakete beim Installieren Skripte ausführen dürfen.
- Übergeben Sie Zugangsdaten nie mit `ARG` oder `ENV` beim Build. Sie bleiben im Image lesbar.
- Dokumentation: [Self-Hosting](https://nextjs.org/docs/app/guides/self-hosting), [Mehrstufige Builds](https://docs.docker.com/build/building/multi-stage/)

<details>
<summary>Show solution</summary>
<p>

**/Dockerfile**

```dockerfile
FROM node:24-bookworm-slim AS builder
WORKDIR /app
RUN corepack enable

# Zuerst nur die Abhängigkeiten: Diese Schicht bleibt bei Codeänderungen im Cache
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

**/.dockerignore**

```text
node_modules
.next
.git
.env*
!.env.example
coverage
test-output
test-results
playwright-report
```

</p>
</details>

## 29.3 Container starten

1. Starten Sie den Container. Der Name `host.docker.internal` führt aus dem Container zur Datenbank auf Ihrem Rechner:

   ```bash
   docker run --rm --name travel-planner -p 3001:3000 \
     --add-host=host.docker.internal:host-gateway \
     -e DATABASE_URL=postgresql://travel_planner:travel_planner@host.docker.internal:5432/travel_planner \
     -e SESSION_SECRET=nur-fuer-den-lokalen-test-0123456789 \
     -e AI_PROVIDER=rules \
     travel-planner
   ```

2. Öffnen Sie `http://localhost:3001` und melden Sie sich an.
3. Beenden Sie den Container mit `docker stop travel-planner` in einem zweiten Terminal.
4. Starten Sie ihn noch einmal ohne `DATABASE_URL`. Was zeigt der Browser, was steht im Terminal?

**Akzeptanzkriterien**

- [ ] Katalog, Login und Wishlist funktionieren unter Port 3001.
- [ ] Schriften, Farben und Dialoge funktionieren. Sonst fehlt `.next/static`.
- [ ] Ohne `DATABASE_URL` zeigt der Katalog die Fehlerseite, und im Terminal steht `ECONNREFUSED`.

**Hinweise**

- `localhost` meint im Container den Container selbst, nicht Ihren Rechner.
- In der PowerShell schreiben Sie den Befehl in eine Zeile oder ersetzen `\` am Zeilenende durch einen Backtick.
- Arbeiten Sie mit Neon, übergeben Sie die Adresse aus Aufgabe 6. Dann brauchen Sie `--add-host` nicht.
- Unter Linux ohne Docker Desktop erreicht der Container die Datenbank so nicht, weil sie nur auf `127.0.0.1` lauscht. Ersetzen Sie dort `-p` und `--add-host` durch `--network host -e PORT=3001`, und verwenden Sie `localhost` in der Adresse.

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-28-travel-planner-auf-vercel-bereitstellen origin/solution-29-docker-image-fuer-den-travel-planner-erstellen
```
