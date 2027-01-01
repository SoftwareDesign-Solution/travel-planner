- [19. KI-Agenten für den Travel Planner vorbereiten](#19-ki-agenten-für-den-travel-planner-vorbereiten)
  - [19.1 Agent mit dem Projekt verbinden](#191-agent-mit-dem-projekt-verbinden)
  - [19.2 Analyse beauftragen](#192-analyse-beauftragen)

Bearbeitungszeit: 25 Minuten

# 19. KI-Agenten für den Travel Planner vorbereiten

In dieser Aufgabe richten Sie einen Coding-Agenten für den Travel Planner ein. Bevor er etwas ändert, prüfen Sie, wie gut er das Projekt versteht.

**Ausgangslage**

- Der Travel Planner hat Katalog, Wishlist, Reisen und eine eigene Anmeldung.
- Sie haben Zugang zu einem Coding-Agenten, der Dateien lesen und Befehle ausführen kann, zum Beispiel Claude Code, Codex, Cursor oder GitHub Copilot im Agent-Modus.
- Alle bisherigen Änderungen sind committet. So sehen Sie später genau, was der Agent geändert hat.

## 19.1 Agent mit dem Projekt verbinden

1. Starten Sie `pnpm dev` und sehen Sie sich die Datei `AGENTS.md` im Hauptordner an. Next.js hat darin einen Block mit Hinweisen für Agenten angelegt.
2. Verbinden Sie den Agenten über MCP mit dem laufenden Entwicklungsserver. Legen Sie dafür `.mcp.json` im Hauptordner an oder lassen Sie die Konfiguration mit diesem Befehl eintragen:

   ```bash
   npx add-mcp next-devtools-mcp@latest
   ```

3. Sorgen Sie dafür, dass der Agent die `.env` nicht liest. Sehen Sie in der Dokumentation Ihres Agenten nach, wie Sie Dateien ausschließen.
4. Starten Sie den Agenten im Hauptordner des Projekts und stellen Sie diese Frage:

   ```text
   Welche Routen hat die laufende Anwendung? Frage den Entwicklungsserver, ändere nichts.
   ```

**Akzeptanzkriterien**

- [ ] Der Agent nennt unter anderem `/destinations`, `/destinations/[slug]`, `/wishlist` und `/trips`.
- [ ] Er hat dafür das Werkzeug `get_routes` benutzt und nicht nur Dateien gelesen.
- [ ] Der Agent kann `SESSION_SECRET` nicht nennen.

**Hinweise**

- Den Block in `AGENTS.md` verwaltet Next.js selbst. Schreiben Sie eigene Regeln immer außerhalb der Markierungen.
- Nach einer Änderung an der MCP-Konfiguration müssen Sie den Agenten meist neu starten. Viele Agenten fragen einmal nach, ob sie dem Server vertrauen dürfen.
- Der Speicherort der Konfiguration hängt vom Agenten ab. `add-mcp` erkennt die gängigen Programme.
- Claude Code liest `AGENTS.md` ab Version 2.1.277, wenn es keine `CLAUDE.md` gibt. In älteren Versionen legen Sie eine `CLAUDE.md` mit der Zeile `@AGENTS.md` an.
- Dokumentation: [Next.js und MCP](https://nextjs.org/docs/app/guides/mcp), [Next.js für Agenten](https://nextjs.org/docs/app/guides/ai-agents)

<details>
<summary>Show solution</summary>
<p>

**/.mcp.json**

```json
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    }
  }
}
```

Für Claude Code sperren Sie die `.env` in `.claude/settings.json`:

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

Damit ist auch die `.env.example` gesperrt. Soll der Agent sie lesen, tragen Sie nur `Read(./.env)` ein.

</p>
</details>

## 19.2 Analyse beauftragen

1. Geben Sie dem Agenten diesen Auftrag:

   ```text
   Analysiere, wie die Wishlist-Seite ihre Filter aus der Adresse liest und anwendet.
   Nenne die beteiligten Dateien und Funktionen in der Reihenfolge des Datenflusses.
   Sage bei jedem Schritt, ob er auf dem Server oder im Browser läuft.
   Ändere keine Dateien.
   ```

2. Vergleichen Sie die Antwort mit dem Quellcode. Prüfen Sie besonders: Wo wird gefiltert, in der Datenbank, auf dem Server oder im Browser?
3. Stellen Sie eine Frage, bei der veraltetes Wissen auffällt:

   ```text
   Mit welcher Datei schützt man in der installierten Version von Next.js Seiten vor dem Rendern?
   Belege die Antwort mit der Dokumentation unter node_modules/next/dist/docs/.
   ```

**Akzeptanzkriterien**

- [ ] Sie können den Datenfluss mit eigenen Worten erklären.
- [ ] Der Agent nennt `proxy.ts` und eine Datei aus der mitgelieferten Dokumentation. Nennt er `middleware.ts`, hat er die Dokumentation nicht gelesen.
- [ ] `git status` zeigt außer der Konfiguration des Agenten und `AGENTS.md` keine Änderungen.

**Hinweise**

- Lassen Sie sich Dateinamen nennen. Eine Antwort ohne Fundstellen können Sie nicht prüfen.
- Klingt die Antwort falsch, fragen Sie nach der Zeile im Code, statt zu diskutieren.

<details>
<summary>Show solution</summary>
<p>

So läuft der Datenfluss im Travel Planner:

| Schritt | Datei | Ort |
| --- | --- | --- |
| Filterleiste schreibt den Filter in die Adresse | `UrlDestinationFilters.tsx`, `toFilterParams` | Browser |
| Proxy prüft das Session-Cookie | `proxy.ts` | Server |
| Seite liest `searchParams` und Benutzer | `wishlist/page.tsx`, `verifySession` | Server |
| **Alle** Einträge des Benutzers laden | `getWishlist` in `wishlist.service.ts` | Server, Datenbank |
| Adresse in einen Filter umwandeln | `parseFilterParams` | Server |
| Einträge filtern und sortieren | `filterDestinations` | Server, im Arbeitsspeicher |
| Karten anzeigen | `DestinationGrid` | Server |

Gefiltert wird also auf dem Server, aber nicht in der Datenbank. Bei 5.000 Einträgen lädt die Seite alle 5.000, auch wenn nur drei zur Suche passen.

</p>
</details>
