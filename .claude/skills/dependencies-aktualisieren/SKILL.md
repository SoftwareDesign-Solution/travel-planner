---
name: dependencies-aktualisieren
description: Aktualisiert Nx, Framework-Plugins und alle übrigen Abhängigkeiten im Travel-Planner-Workspace auf die neuesten Versionen, z. B. vor einem Workshop-Termin oder mit "Aktualisiere die Dependencies".
---

# Dependencies aktualisieren

Aktualisiert die Abhängigkeiten **nur im Referenz-Workspace**. Workshop-Repositories werden danach mit `workshop-bereitstellen` neu erzeugt, nie direkt aktualisiert.

## Ablauf

1. **Vorprüfung:** Arbeitsverzeichnis sauber, sonst abbrechen und nachfragen. Eigenen Branch anlegen, z. B. `chore/update-dependencies-JJJJ-MM-TT`.

2. **Nx und Plugins**
   - `pnpm exec nx migrate latest`
   - `pnpm install`
   - Gibt es eine `migrations.json`: `pnpm exec nx migrate --run-migrations`, danach `migrations.json` löschen.

3. **Übrige Pakete**
   - `pnpm dlx npm-check-updates -u --deep` mit Ausschluss der Pins aus der `CLAUDE.md`:
     `--reject json-server,json-server-auth,@esbuild/win32-arm64`
   - Weitere Pins in der `CLAUDE.md` ebenfalls ausschließen.
   - `pnpm install`

4. **Prüfung aller vorhandenen Apps**
   - `pnpm exec nx run-many -t lint typecheck test build`
   - Bei Fehlern: Changelog bzw. Migrationshinweise des betroffenen Pakets lesen und den Code anpassen. Workshop- und Aufgaben-Marker dabei erhalten und auch die auskommentierten Basic-Varianten mit anpassen.
   - Lässt sich ein Paket nicht sinnvoll anheben: auf der letzten funktionierenden Version lassen und in der Zusammenfassung begründen.

5. **Commit** (erst nach Bestätigung durch Manuel): `chore(<projekt>): update dependencies` bzw. `chore(workspace): update dependencies`.

## Zusammenfassung für Manuel

- Wichtigste Versionssprünge (Framework, Router, State-Management, Build-Tools)
- Breaking Changes und angepasste Stellen
- Was im Workshop erwähnenswert ist (neue APIs, veraltete Muster)
- Nicht angehobene Pakete mit Grund
