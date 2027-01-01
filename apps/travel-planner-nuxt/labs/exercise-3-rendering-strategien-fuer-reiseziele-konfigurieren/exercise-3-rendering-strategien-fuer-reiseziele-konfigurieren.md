- [3. Rendering-Strategien für Reiseziele konfigurieren](#3-rendering-strategien-für-reiseziele-konfigurieren)
  - [3.1 Rendering-Strategien vergleichen](#31-rendering-strategien-vergleichen)
  - [3.2 Diagramm verzögert hydrieren](#32-diagramm-verzögert-hydrieren)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-3-rendering-strategien-fuer-reiseziele-konfigurieren`

# 3. Rendering-Strategien für Reiseziele konfigurieren

In dieser Aufgabe vergleichen Sie vier Arten, eine Seite zu rendern. Danach sorgen Sie dafür, dass das Diagramm der Detailseite erst dann JavaScript lädt, wenn es gebraucht wird.

**Ausgangslage**

- Katalog und Detailseiten sind fertig. Nuxt rendert sie bei jeder Anfrage auf dem Server.
- In der `nuxt.config.ts` gibt es noch keine `routeRules`.

## 3.1 Rendering-Strategien vergleichen

1. Zeigen Sie auf der Detailseite vorübergehend an, wann sie gerendert wurde:

   ```ts
   const renderedAt = useState('rendered-at', () => new Date().toLocaleTimeString('de-DE'));
   ```

   Geben Sie `renderedAt` oben auf der Seite aus.
2. Tragen Sie nacheinander diese Regeln für `/destinations/lissabon-pt` in der `nuxt.config.ts` ein: keine Regel, `{ ssr: false }`, `{ swr: 30 }` und `{ prerender: true }`.
3. Bauen und starten Sie das Projekt jedes Mal neu:

   ```bash
   pnpm build
   pnpm preview
   ```

4. Laden Sie die Seite mehrmals neu und sehen Sie sich den Seitenquelltext an. Füllen Sie die Tabelle aus:

   | Regel | Steht die Überschrift im Quelltext? | Wann ändert sich die Uhrzeit? |
   | --- | --- | --- |
   | keine |  |  |
   | `ssr: false` |  |  |
   | `swr: 30` |  |  |
   | `prerender: true` |  |  |

5. Entscheiden Sie: Welche Regel passt zum Katalog, welche zu einer persönlichen Wishlist?
6. Machen Sie alle Änderungen dieser Teilaufgabe rückgängig.

**Akzeptanzkriterien**

- [ ] Die Tabelle ist ausgefüllt.
- [ ] Sie können erklären, warum `prerender` für eine persönliche Seite nicht geeignet ist.
- [ ] `git status` zeigt keine Änderungen.

**Hinweise**

- `swr` und `prerender` wirken erst nach `pnpm build`, nicht mit `pnpm dev`.
- Entwicklertools zeigen das fertige Dokument, auch wenn es im Browser entstanden ist. Entscheidend ist der Seitenquelltext.
- `useState` überträgt den Wert vom Server in den Browser. Mit einem normalen `ref` stünden dort zwei verschiedene Uhrzeiten, und Vue würde eine Warnung ausgeben.
- Dokumentation: [Rendering-Modi](https://nuxt.com/docs/4.x/guide/concepts/rendering), [Prerendering](https://nuxt.com/docs/4.x/getting-started/prerendering)

<details>
<summary>Show solution</summary>
<p>

| Regel | Steht die Überschrift im Quelltext? | Wann ändert sich die Uhrzeit? |
| --- | --- | --- |
| keine | ja | bei jedem Neuladen |
| `ssr: false` | nein | bei jedem Neuladen, sie entsteht im Browser |
| `swr: 30` | ja | frühestens nach 30 Sekunden: Die erste Anfrage danach bekommt noch die alte Seite, die nächste die neue |
| `prerender: true` | ja | erst nach einem neuen Build |

Der Katalog ist für alle gleich und ändert sich selten. Dafür passt `swr`. Sie setzen es in Aufgabe 13 für die API ein. Eine Wishlist ist persönlich. Sie wird bei jeder Anfrage gerendert und nie gemeinsam zwischengespeichert, sonst sähe der nächste Besucher fremde Daten.

Die Regel in der `nuxt.config.ts` sieht so aus:

```ts
routeRules: {
  '/destinations/lissabon-pt': { swr: 30 },
},
```

</p>
</details>

## 3.2 Diagramm verzögert hydrieren

Das Diagramm steht im unteren Teil der Seite. Der Server rendert es weiterhin, der Browser lädt das JavaScript dafür aber erst, wenn es sichtbar wird.

1. Verwenden Sie auf der Detailseite die verzögerte Variante von `MonthlyRatingChart`.
2. Hydrieren Sie die Komponente, sobald sie sichtbar wird.

**Akzeptanzkriterien**

- [ ] Das Diagramm steht weiterhin im Seitenquelltext.
- [ ] Im Netzwerk-Tab erscheint bei schmalem Fenster erst beim Scrollen eine Datei mit `MonthlyRatingChart` im Namen.

**Hinweise**

- Das Präfix `Lazy` vor dem Namen einer Komponente teilt sie in eine eigene Datei auf.
- Die Props für verzögertes Hydrieren beginnen mit `hydrate-on-`.
- Das Ergebnis prüfen Sie am besten mit `pnpm dev`. Im Produktionsbuild heißen die Dateien anders.
- Dokumentation: [Verzögertes Hydrieren](https://nuxt.com/docs/4.x/directory-structure/app/components#delayed-or-lazy-hydration)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/[slug].vue**

```diff
               Beste Reisezeit
             </h2>
             <div class="mt-4">
-              <MonthlyRatingChart :ratings="details.monthlyRatings" />
+              <LazyMonthlyRatingChart
+                :ratings="details.monthlyRatings"
+                hydrate-on-visible
+              />
             </div>

           <h2 class="mt-10 font-display text-3xl">
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-2-reisezieluebersicht-und-detailseiten-erstellen origin/solution-3-rendering-strategien-fuer-reiseziele-konfigurieren
```
