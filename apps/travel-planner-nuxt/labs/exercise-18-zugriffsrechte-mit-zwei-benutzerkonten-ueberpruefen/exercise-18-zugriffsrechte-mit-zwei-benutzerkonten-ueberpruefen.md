- [18. Zugriffsrechte mit zwei Benutzerkonten überprüfen](#18-zugriffsrechte-mit-zwei-benutzerkonten-überprüfen)
  - [18.1 Zwei Konten vorbereiten](#181-zwei-konten-vorbereiten)
  - [18.2 Fremde Daten angreifen](#182-fremde-daten-angreifen)
  - [18.3 Schutz gezielt entfernen](#183-schutz-gezielt-entfernen)

Bearbeitungszeit: 25 Minuten

# 18. Zugriffsrechte mit zwei Benutzerkonten überprüfen

In dieser Aufgabe greifen Sie Ihren eigenen Travel Planner an. Mit zwei Konten prüfen Sie, ob jemand fremde Daten lesen, ändern oder löschen kann.

**Ausgangslage**

- Wishlist und Reisen filtern in jeder Abfrage nach dem angemeldeten Benutzer.
- Im Lab-Ordner liegt `checkliste-zugriffsrechte.md`. Tragen Sie dort Ihre Ergebnisse ein.
- Greifen Sie nur Ihre lokale Anwendung an. Fremde Systeme dürfen Sie so nur mit Erlaubnis des Betreibers testen.

## 18.1 Zwei Konten vorbereiten

1. Registrieren Sie **Konto A** in einem normalen Browserfenster und **Konto B** in einem privaten Fenster.
2. Merken Sie mit jedem Konto ein anderes Reiseziel. Planen Sie mit Konto A außerdem eine Reise.
3. Rufen Sie mit Konto A `/api/wishlist` und `/api/trips` auf und notieren Sie die `id` des Eintrags und die `id` der Reise.
4. Rufen Sie mit Konto B dieselben Adressen auf.

**Akzeptanzkriterien**

- [ ] Konto B sieht nur eigene Daten.
- [ ] Sie haben beide IDs von Konto A notiert.

**Hinweise**

- Zwei normale Fenster desselben Browsers teilen sich die Cookies. Deshalb brauchen Sie ein privates Fenster oder einen zweiten Browser.

## 18.2 Fremde Daten angreifen

Jeder Endpunkt ist über das Netzwerk erreichbar. Wer angemeldet ist, kann ihn mit beliebigen Werten aufrufen.

1. Öffnen Sie mit **Konto B** die Konsole der Entwicklertools.
2. Löschen Sie den Wishlist-Eintrag von **Konto A**. Setzen Sie dafür seine ID ein:

   ```js
   await fetch('/api/wishlist/1', { method: 'DELETE' }).then((r) => r.status);
   ```

3. Versuchen Sie mit `PUT`, den Eintrag von Konto A zu ändern. Der Body braucht alle Felder des Formulars. Kopieren Sie ihn aus dem Netzwerk-Tab, während Konto B einen eigenen Eintrag bearbeitet.
4. Planen Sie mit Konto B eine Reise für den Wishlist-Eintrag von Konto A, und löschen Sie die Reise von Konto A.
5. Melden Sie Konto B ab und wiederholen Sie Schritt 2.
6. Füllen Sie die Checkliste aus.

**Akzeptanzkriterien**

- [ ] Alle Angriffe mit Konto B enden mit dem Status 404. Die Daten von Konto A sind unverändert.
- [ ] Ohne Anmeldung ist der Status 401.
- [ ] Alle Punkte der Checkliste sind ausgefüllt.

**Hinweise**

- Chrome verlangt vor dem ersten Einfügen in die Konsole eine Bestätigung. Folgen Sie dem Hinweis, der dort erscheint.
- Der Status 404 verrät nicht, ob es die ID gibt. Wer sie errät, erfährt also nichts.
- Ergibt `PUT` den Status 422, sind die Eingaben ungültig. Erst mit gültigen Eingaben prüfen Sie den Besitzer.

<details>
<summary>Show solution</summary>
<p>

```js
// Reise für den Eintrag von Konto A planen
await fetch('/api/trips', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ wishlistId: 1, startDate: '2030-06-01', endDate: '2030-06-08', notes: '' }),
}).then((r) => r.json());

// Eintrag von Konto A ändern
await fetch('/api/wishlist/1', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Gehackt', country: 'Nirgendwo', description: 'Das darf nicht klappen.',
    season: 'Sommer', tags: '', price: 1, duration: 1, imageUrl: '',
  }),
}).then((r) => r.status);

// Reise von Konto A löschen
await fetch('/api/trips/1', { method: 'DELETE' }).then((r) => r.status);
```

</p>
</details>

## 18.3 Schutz gezielt entfernen

1. Entfernen Sie in `removeFromWishlist` vorübergehend die Bedingung mit `userId`.
2. Wiederholen Sie den Angriff von Konto B auf einen Eintrag von Konto A. Wählen Sie dafür einen Eintrag **ohne** geplante Reise.
3. Machen Sie die Änderung rückgängig und wiederholen Sie den Angriff ein drittes Mal.
4. Suchen Sie in `wishlist.service.ts` und `trip.service.ts` nach Abfragen ohne `userId`.

**Akzeptanzkriterien**

- [ ] Ohne die Bedingung löscht Konto B den Eintrag von Konto A. TypeScript und die Oberfläche melden keinen Fehler.
- [ ] Mit der Bedingung schlägt der Angriff wieder fehl.
- [ ] `git diff` zeigt keine Änderung am Service.

**Hinweise**

- In der Oberfläche fällt eine fehlende Prüfung nicht auf. Sie zeigt sich erst, wenn jemand eine fremde ID schickt.
- Dokumentation: [OWASP: Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)

<details>
<summary>Show solution</summary>
<p>

Diese Stellen wehren die Angriffe ab:

| Stelle | Schutz |
| --- | --- |
| Alle Funktionen in `wishlist.service.ts` und `trip.service.ts` | `userId` in der Bedingung |
| `createTrip` | Prüfung, ob der Wishlist-Eintrag dem Benutzer gehört |
| Alle Endpunkte mit persönlichen Daten | `requireUserSession` als erste Anweisung |
| `auth.global.ts` | schützt nur die Seiten, nicht die Daten |
| `getRedirectTarget` | nur Ziele innerhalb des Travel Planners |
| `nuxt-auth-utils` | veränderte Cookies gelten als ungültig |

</p>
</details>
