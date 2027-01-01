- [18. Zugriffsrechte mit zwei Benutzerkonten überprüfen](#18-zugriffsrechte-mit-zwei-benutzerkonten-überprüfen)
  - [18.1 Zwei Konten vorbereiten](#181-zwei-konten-vorbereiten)
  - [18.2 Fremde Daten angreifen](#182-fremde-daten-angreifen)
  - [18.3 Schutz gezielt entfernen](#183-schutz-gezielt-entfernen)

Bearbeitungszeit: 30 Minuten

# 18. Zugriffsrechte mit zwei Benutzerkonten überprüfen

In dieser Aufgabe greifen Sie Ihren eigenen Travel Planner an. Mit zwei Konten prüfen Sie, ob jemand fremde Daten lesen, ändern oder löschen kann.

**Ausgangslage**

- Wishlist und Reisen filtern in jeder Abfrage nach dem angemeldeten Benutzer.
- Im Lab-Ordner liegt `checkliste-zugriffsrechte.md`. Tragen Sie dort Ihre Ergebnisse ein.
- Greifen Sie nur Ihre lokale Anwendung an. Fremde Systeme dürfen Sie so nur mit Erlaubnis des Betreibers testen.

## 18.1 Zwei Konten vorbereiten

1. Registrieren Sie **Konto A** in einem normalen Browserfenster und **Konto B** in einem privaten Fenster.
2. Merken Sie mit jedem Konto ein anderes Reiseziel. Planen Sie mit Konto A außerdem eine Reise.
3. Notieren Sie aus Drizzle Studio (`pnpm db:studio`) die `id` des Wishlist-Eintrags und die `id` der Reise von Konto A.
4. Rufen Sie mit Konto B `/wishlist` und `/trips` auf.

**Akzeptanzkriterien**

- [ ] Konto B sieht unter `/wishlist` und `/trips` nur eigene Daten.
- [ ] Sie haben beide IDs von Konto A notiert.

**Hinweise**

- Zwei normale Fenster desselben Browsers teilen sich die Cookies. Deshalb brauchen Sie ein privates Fenster oder einen zweiten Browser.

## 18.2 Fremde Daten angreifen

Eine Server Action ist über das Netzwerk erreichbar. Wer angemeldet ist, kann sie mit beliebigen Werten aufrufen.

1. Öffnen Sie mit **Konto B** die Wishlist und den Netzwerk-Tab der Entwicklertools.
2. Löschen Sie den Eintrag von Konto B. Klicken Sie die neue `POST`-Anfrage mit der rechten Maustaste an und wählen Sie „Als fetch kopieren“ (in Chrome unter „Kopieren“).
3. Fügen Sie den Aufruf in die Konsole ein. Ersetzen Sie bei `body` die ID durch die ID des Eintrags von **Konto A** und führen Sie ihn aus.
4. Sehen Sie sich im Netzwerk-Tab die Antwort an und prüfen Sie die Tabelle `wishlist`.
5. Wiederholen Sie den Angriff für „Reise planen“. Merken Sie dafür mit Konto B wieder ein Reiseziel und planen Sie eine Reise. Ersetzen Sie im kopierten Aufruf die `wishlistId`.
6. Rufen Sie nach dem Abmelden von Konto B den kopierten Aufruf aus Schritt 3 noch einmal auf.

**Akzeptanzkriterien**

- [ ] Die Antwort enthält „Dieser Eintrag ist nicht mehr in deiner Wishlist.“ Der Eintrag von Konto A ist noch da.
- [ ] Für den fremden Wishlist-Eintrag entsteht keine Reise.
- [ ] Ohne Anmeldung ändert der Aufruf nichts.

**Hinweise**

- Der Inhalt von `body` ist die Liste der Argumente, beim Löschen zum Beispiel `[2]`.
- Chrome verlangt vor dem ersten Einfügen in die Konsole eine Bestätigung. Folgen Sie dem Hinweis, der dort erscheint.
- Die Kennung der Action steht in der Kopfzeile `next-action`. Nach einer Änderung am Code kann sie sich ändern. Kopieren Sie den Aufruf dann neu.
- Die Meldung verrät nicht, ob es die ID gibt. Wer sie errät, erfährt also nichts.

<details>
<summary>Show solution</summary>
<p>

Der Aufruf sieht nach der Änderung etwa so aus. Ihre Kennung ist eine andere:

```js
await fetch('http://localhost:3000/wishlist', {
  method: 'POST',
  headers: {
    accept: 'text/x-component',
    'content-type': 'text/plain;charset=UTF-8',
    'next-action': '4072884650c82e11d03d01abfc96b65d60a1675e2d',
  },
  body: '[1]', // ID des Eintrags von Konto A
});
```

Die Antwort:

```text
1:{"error":"Dieser Eintrag ist nicht mehr in deiner Wishlist."}
```

</p>
</details>

## 18.3 Schutz gezielt entfernen

1. Entfernen Sie in `removeFromWishlist` vorübergehend die Bedingung mit `userId`.
2. Wiederholen Sie den Angriff von Konto B auf den Eintrag von Konto A. Wählen Sie dafür einen Eintrag **ohne** geplante Reise.
3. Machen Sie die Änderung rückgängig und wiederholen Sie den Angriff ein drittes Mal.
4. Suchen Sie in `wishlist.service.ts` und `trip.service.ts` nach Abfragen ohne `userId`.
5. Prüfen Sie zum Schluss die übrigen Punkte der Checkliste.

**Akzeptanzkriterien**

- [ ] Ohne die Bedingung löscht Konto B den Eintrag von Konto A. TypeScript und die Oberfläche melden keinen Fehler.
- [ ] Mit der Bedingung schlägt der Angriff wieder fehl.
- [ ] `git diff` zeigt keine Änderung am Service.
- [ ] Alle Punkte der Checkliste sind ausgefüllt.

**Hinweise**

- In der Oberfläche fällt eine fehlende Prüfung nicht auf. Sie zeigt sich erst, wenn jemand eine fremde ID schickt.
- Dokumentation: [Datensicherheit in Next.js](https://nextjs.org/docs/app/guides/data-security), [OWASP: Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)

<details>
<summary>Show solution</summary>
<p>

Diese Stellen wehren die Angriffe ab:

| Stelle | Schutz |
| --- | --- |
| Alle Funktionen in `wishlist.service.ts` und `trip.service.ts` | `userId` in der Bedingung |
| `createTrip` | Prüfung, ob der Wishlist-Eintrag dem Benutzer gehört |
| Alle Server Actions | `verifySession` als erste Anweisung |
| `getRedirectTarget` | nur Ziele innerhalb des Travel Planners |
| `decryptSession` | veränderte Cookies gelten als ungültig |

</p>
</details>
