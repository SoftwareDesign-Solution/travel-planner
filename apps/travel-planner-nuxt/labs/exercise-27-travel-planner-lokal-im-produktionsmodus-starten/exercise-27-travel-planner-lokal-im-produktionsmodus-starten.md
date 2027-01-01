- [27. Travel Planner lokal im Produktionsmodus starten](#27-travel-planner-lokal-im-produktionsmodus-starten)
  - [27.1 Produktionsbuild erstellen und lesen](#271-produktionsbuild-erstellen-und-lesen)
  - [27.2 Im Produktionsmodus starten](#272-im-produktionsmodus-starten)

Bearbeitungszeit: 20 Minuten

# 27. Travel Planner lokal im Produktionsmodus starten

In dieser Aufgabe bauen Sie den Travel Planner für die Produktion und starten ihn lokal. Sie sehen, was sich gegenüber dem Entwicklungsmodus ändert.

**Ausgangslage**

- Alle Tests laufen durch.
- Die lokale Datenbank ist gestartet, `pnpm dev` ist beendet.

## 27.1 Produktionsbuild erstellen und lesen

1. Führen Sie alle Prüfungen nacheinander aus. Bricht ein Befehl ab, beheben Sie den Fehler zuerst:

   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```

2. Sehen Sie sich den Ordner `.output` an. Was liegt in `public`, was in `server`? Vergleichen Sie die Größe mit `node_modules`.
3. Stoppen Sie die Datenbank mit `docker compose stop db` und wiederholen Sie den Build. Starten Sie sie danach mit `docker compose start db` wieder.

**Akzeptanzkriterien**

- [ ] Alle vier Befehle laufen ohne Fehler durch.
- [ ] `.output/nitro.json` nennt das Preset `node-server`.
- [ ] Der Build gelingt auch ohne Datenbank, und Sie wissen, warum.

**Hinweise**

- `nuxt build` prüft weder Typen noch Lint-Regeln. Deshalb stehen beide extra in der Liste.
- Dokumentation: [nuxt build](https://nuxt.com/docs/4.x/api/commands/build), [Ordner .output](https://nuxt.com/docs/4.x/directory-structure/output)

<details>
<summary>Show solution</summary>
<p>

| Ordner | Inhalt |
| --- | --- |
| `.output/public` | JavaScript, CSS, Schriften und Bilder für den Browser |
| `.output/server` | der Server mit allen Paketen, die er zur Laufzeit braucht |

`.output` ist um ein Vielfaches kleiner als `node_modules` und läuft ohne diesen Ordner.

Der Build braucht keine Datenbank, weil er keine Seite im Voraus rendert. Der Datenbank-Client verbindet sich erst bei der ersten Abfrage. Mit einer Regel wie `prerender: true` für den Katalog wäre das anders.

</p>
</details>

## 27.2 Im Produktionsmodus starten

1. Starten Sie den Travel Planner mit `pnpm preview`. Prüfen Sie Katalog, Login, Wishlist und eine Reise.
2. Beenden Sie ihn und starten Sie den Server direkt, so wie auf einem echten Server:

   ```bash
   node .output/server/index.mjs
   ```

   Was zeigt der Katalog? Was steht im Terminal?

3. Starten Sie ihn noch einmal mit Ihren Umgebungsvariablen:

   ```bash
   node --env-file=.env .output/server/index.mjs
   ```

4. Setzen Sie in der `.env` vor `NUXT_APP_SECRET` ein `#` und starten Sie den Server neu, ohne neuen Build. Öffnen Sie den Katalog und versuchen Sie, sich anzumelden.
5. Ändern Sie eine Überschrift im Quellcode und laden Sie die Seite neu. Was passiert?
6. Machen Sie die Änderungen aus den Schritten 4 und 5 rückgängig.

**Akzeptanzkriterien**

- [ ] Login, Wishlist und Reisen funktionieren im Produktionsmodus.
- [ ] In den Entwicklertools steht beim Cookie `nuxt-auth-session` ein Haken bei `Secure`.
- [ ] Ohne `.env` zeigt der Katalog „Reiseziele konnten nicht geladen werden“. Im Terminal steht die Ursache, im Browser nicht.
- [ ] Ohne `NUXT_APP_SECRET` funktioniert der Katalog, aber nicht die Anmeldung.

**Hinweise**

- `pnpm preview` liest die `.env`, der Server selbst nicht. In der Produktion setzen Sie die Variablen dort, wo der Server läuft.
- Der Server verwendet den letzten Build. Änderungen am Quellcode brauchen einen neuen Build, Änderungen an Umgebungsvariablen nur einen Neustart.
- Ein fehlendes Geheimnis fällt erst bei der ersten Anmeldung auf. Prüfen Sie den Login deshalb nach jeder Veröffentlichung.
- Cookies mit `Secure` überträgt der Browser nur über HTTPS. Für `localhost` machen Chrome, Edge und Firefox eine Ausnahme. Unter der IP-Adresse Ihres Rechners klappt der Login deshalb nicht.
- Dokumentation: [nuxt preview](https://nuxt.com/docs/4.x/api/commands/preview), [Bereitstellung](https://nuxt.com/docs/4.x/getting-started/deployment)

<details>
<summary>Show solution</summary>
<p>

| | `pnpm dev` | Server aus `.output` |
| --- | --- | --- |
| Änderung am Quellcode | sofort sichtbar | erst nach neuem Build |
| `.env` | wird gelesen | nur mit `--env-file` oder `pnpm preview` |
| Fehler auf dem Server | Meldung mit Ursache und Quellcode | allgemeine Meldung, Ursache nur im Terminal |
| `NUXT_APP_SECRET` | Nuxt erzeugt bei Bedarf einen Wert | Pflicht |

Ohne Geheimnis antwortet der Server beim Anmelden mit dem Status 500. Im Terminal steht: „`appSecret` is not set.“

</p>
</details>
