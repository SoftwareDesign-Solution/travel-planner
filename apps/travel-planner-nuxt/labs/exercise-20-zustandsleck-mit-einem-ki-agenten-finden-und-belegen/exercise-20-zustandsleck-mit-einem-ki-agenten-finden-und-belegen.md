- [20. Zustandsleck mit einem KI-Agenten finden und belegen](#20-zustandsleck-mit-einem-ki-agenten-finden-und-belegen)
  - [20.1 Agenten verbinden](#201-agenten-verbinden)
  - [20.2 Zustandsleck untersuchen](#202-zustandsleck-untersuchen)
  - [20.3 Ursache beheben](#203-ursache-beheben)

Bearbeitungszeit: 25 Minuten

# 20. Zustandsleck mit einem KI-Agenten finden und belegen

In dieser Aufgabe suchen Sie mit einem Coding-Agenten einen Fehler, der beim Entwickeln leicht unbemerkt bleibt: Besucher sehen die Auswahl anderer Besucher. Der Agent soll die Ursache nicht nur nennen, sondern belegen.

**Ausgangslage**

- Alle bisherigen Änderungen sind committet. So sehen Sie später genau, was der Agent geändert hat.
- Sie haben Zugang zu einem Coding-Agenten, der Dateien lesen und Befehle ausführen kann, zum Beispiel Claude Code, Codex, Cursor oder GitHub Copilot im Agent-Modus.
- Im Lab-Ordner liegt unter `files` eine andere Fassung von `useComparison.ts`. Sie stammt von einer Kollegin und kann zusätzlich eine Auswahl aus einem Link übernehmen: `/destinations?vergleich=1,3`.

## 20.1 Agenten verbinden

1. Installieren Sie die Nuxt DevTools. Ab Version 4 bringen sie einen MCP-Server mit:

   ```bash
   pnpm add -D @nuxt/devtools@^4
   ```

2. Legen Sie `.mcp.json` im Hauptordner an und tragen Sie drei Server ein:

   | Server | Wofür? |
   | --- | --- |
   | Nuxt MCP Server (`https://nuxt.com/mcp`) | Dokumentation |
   | Nuxt DevTools (`http://localhost:3000/__devtools/__mcp`) | Serverfehler und Zustand der laufenden Anwendung |
   | Playwright MCP (`@playwright/mcp`) | Browser, Konsole und Netzwerk |

3. Sorgen Sie dafür, dass der Agent die `.env` nicht liest.
4. Starten Sie `pnpm dev` und danach den Agenten im Hauptordner. Fragen Sie ihn:

   ```text
   Welche MCP-Server sind verbunden? Öffne http://localhost:3000/destinations im Browser
   und nenne mir die Anzahl der Karten. Ändere nichts.
   ```

**Akzeptanzkriterien**

- [ ] Der Agent nennt zwölf Karten und hat dafür den Browser benutzt.
- [ ] Der Agent kann `NUXT_APP_SECRET` nicht nennen.

**Hinweise**

- Der Speicherort der Konfiguration hängt vom Agenten ab. Claude Code liest `.mcp.json` im Hauptordner und fragt beim ersten Mal, ob Sie den Servern vertrauen.
- Meldet `pnpm dev`, dass `@vitejs/devtools` fehlt, installieren Sie das Paket mit `pnpm add -D @vitejs/devtools`.
- Der MCP-Server der DevTools kann auch Prozesse starten. Sperren Sie Werkzeuge, die Sie nicht brauchen.
- Stimmt ein Name oder eine Adresse nicht mehr, hat sich ein Server geändert. Sehen Sie dann in der Dokumentation nach.
- Dokumentation: [Nuxt MCP Server](https://nuxt.com/docs/4.x/guide/ai/mcp), [Nuxt DevTools 4](https://nuxt.com/modules/devtools/upgrading-to-v4), [Playwright MCP](https://github.com/microsoft/playwright-mcp)

<details>
<summary>Show solution</summary>
<p>

**/.mcp.json** (Windows)

```json
{
  "mcpServers": {
    "nuxt-docs": { "type": "http", "url": "https://nuxt.com/mcp" },
    "playwright": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "@playwright/mcp@latest"]
    },
    "nuxt-devtools": {
      "type": "http",
      "url": "http://localhost:3000/__devtools/__mcp",
      "headers": { "Origin": "http://localhost:3000" }
    }
  }
}
```

Unter macOS und Linux heißt es bei `playwright`: `"command": "npx", "args": ["-y", "@playwright/mcp@latest"]`.

Für Claude Code sperren Sie die `.env` und das Starten von Prozessen in `.claude/settings.json`:

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "mcp__nuxt-devtools__devframes_plugin_terminals_spawn"]
  }
}
```

</p>
</details>

## 20.2 Zustandsleck untersuchen

1. Ersetzen Sie Ihr `useComparison.ts` durch die Datei aus `files` und starten Sie `pnpm dev` neu. Lesen Sie die Datei noch **nicht**.
2. Geben Sie dem Agenten nur das, was ein Besucher berichten würde:

   ```text
   Ein Besucher berichtet: Beim Öffnen des Katalogs steht in der Kopfzeile kurz „Vergleich: 2“,
   obwohl er nie etwas vorgemerkt hat. Finde die Ursache und belege sie mit einem Experiment.
   Die Anwendung läuft auf http://localhost:3000. Ändere nichts am Code.
   ```

3. Prüfen Sie die Antwort. Eine Erklärung allein genügt nicht: Verlangen Sie eine Folge von Schritten, mit der Sie den Fehler selbst auslösen.
4. Wiederholen Sie das Experiment von Hand, ohne den Agenten.

**Akzeptanzkriterien**

- [ ] Sie können den Fehler mit zwei Anfragen auslösen: Die erste hinterlässt eine Auswahl, die zweite bekommt sie zu sehen.
- [ ] Sie können erklären, warum der Fehler mit einem einzigen Besucher nicht auffällt.
- [ ] `git status` zeigt außer `useComparison.ts` und der Konfiguration des Agenten keine Änderungen.

**Hinweise**

- Mit `curl` sehen Sie das HTML vom Server, bevor der Browser es ändert. Jeder Aufruf ist ein neuer Besucher ohne Cookies.
- Im Browser meldet die Konsole eine Abweichung bei der Hydration. Schlägt der Agent `<ClientOnly>` vor, verdeckt er nur die Anzeige. Die fremden Daten bleiben auf dem Server.
- Nennt der Agent die Ursache sofort, fragen Sie: „Woran würde ich merken, dass du dich irrst?“

<details>
<summary>Show solution</summary>
<p>

Starten Sie `pnpm dev` neu und führen Sie in der Git Bash aus:

```bash
# 1. Neuer Besucher: keine Auswahl
curl -s "http://localhost:3000/destinations" | grep -c "Vergleich:"
# 2. Jemand öffnet den Link einer Kollegin
curl -s "http://localhost:3000/destinations?vergleich=1,3" > /dev/null
# 3. Wieder ein neuer Besucher: Er bekommt die fremde Auswahl
curl -s "http://localhost:3000/destinations" | grep -c "Vergleich:"
```

Der erste Aufruf gibt `0` aus, der dritte eine Zahl größer als `0`.

Die Ursache ist `const ids = ref<number[]>([])` außerhalb der Funktion. Der Server lädt das Modul einmal und behält es für alle Anfragen. Schreibt eine Anfrage in `ids`, sieht jede weitere diesen Wert. Im Browser hat jeder Besucher sein eigenes Modul. Deshalb ist dort zunächst nichts falsch.

</p>
</details>

## 20.3 Ursache beheben

1. Lassen Sie den Agenten die Ursache beheben. Der Link mit `?vergleich=` soll weiterhin funktionieren.
2. Lesen Sie den Diff. Hat der Agent mehr geändert als nötig?
3. Wiederholen Sie Ihr Experiment aus 20.2.
4. Lassen Sie den Agenten in `app/composables`, `app/utils` und `server` nach weiteren veränderlichen Werten auf oberster Ebene suchen. Bewerten Sie jeden Fund.

**Akzeptanzkriterien**

- [ ] Im dritten Schritt des Experiments erscheint keine Auswahl mehr.
- [ ] Die Auswahl bleibt beim Wechsel zwischen Katalog und Detailseite erhalten.
- [ ] In der Konsole steht keine Warnung zur Hydration.

**Hinweise**

- Nicht jeder Wert auf oberster Ebene ist ein Fehler. Der Datenbank-Client in `server/utils/db.ts` soll für alle Anfragen derselbe sein. Entscheidend ist, ob der Wert zu einem Besucher gehört.
- Für die nächsten Aufgaben können Sie die Erweiterung behalten oder mit `git restore app/composables/useComparison.ts` zu Ihrer Fassung zurückkehren.
- Dokumentation: [Zustand über Anfragen hinweg](https://vuejs.org/guide/scaling-up/ssr.html#cross-request-state-pollution)

<details>
<summary>Show solution</summary>
<p>

**/app/composables/useComparison.ts**

```ts
export function useComparison() {
  const route = useRoute();
  const ids = useState<number[]>('comparison', () => {
    const shared = route.query.vergleich;
    return typeof shared === 'string' && shared
      ? shared.split(',').map(Number).filter(Number.isInteger)
      : [];
  });

  function toggle(id: number) {
    ids.value = ids.value.includes(id)
      ? ids.value.filter((entry) => entry !== id)
      : [...ids.value, id];
  }

  return { ids, toggle };
}
```

`useState` legt den Wert für jede Anfrage neu an und überträgt ihn in den Browser.

</p>
</details>
