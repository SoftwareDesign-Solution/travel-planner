# Checkliste: Zugriffsrechte

Konto A ist der Besitzer der Daten, Konto B der Angreifer.

| Nr. | Prüfung | Erwartet | Ergebnis |
| --- | --- | --- | --- |
| 1 | Konto B öffnet `/wishlist` | nur eigene Einträge |  |
| 2 | Konto B öffnet `/trips` | nur eigene Reisen |  |
| 3 | Konto B löscht einen Wishlist-Eintrag von Konto A | Fehlermeldung, Eintrag bleibt |  |
| 4 | Konto B bearbeitet einen Wishlist-Eintrag von Konto A | Fehlermeldung, Eintrag unverändert |  |
| 5 | Konto B plant eine Reise für einen Wishlist-Eintrag von Konto A | Fehlermeldung, keine Reise |  |
| 6 | Konto B löscht eine Reise von Konto A | Fehlermeldung, Reise bleibt |  |
| 7 | Aufruf einer Server Action ohne Anmeldung | keine Änderung |  |
| 8 | `/wishlist` und `/trips` ohne Anmeldung | Weiterleitung zum Login |  |
| 9 | Ein Zeichen im Session-Cookie ändern | abgemeldet |  |
| 10 | Login mit `?redirect=https://example.com` | Katalog, nicht die fremde Seite |  |
| 11 | Quelltext und Netzwerk-Tab nach `passwordHash` und `scrypt$` durchsuchen | kein Treffer |  |
