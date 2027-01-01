# Checkliste: Zugriffsrechte

Konto A ist der Besitzer der Daten, Konto B der Angreifer.

| Nr. | Prüfung | Erwartet | Ergebnis |
| --- | --- | --- | --- |
| 1 | Konto B öffnet `/wishlist` | nur eigene Einträge |  |
| 2 | Konto B öffnet `/trips` | nur eigene Reisen |  |
| 3 | Konto B löscht einen Wishlist-Eintrag von Konto A | 404, Eintrag bleibt |  |
| 4 | Konto B ändert einen Wishlist-Eintrag von Konto A | 404, Eintrag unverändert |  |
| 5 | Konto B plant eine Reise für einen Wishlist-Eintrag von Konto A | 404, keine Reise |  |
| 6 | Konto B löscht eine Reise von Konto A | 404, Reise bleibt |  |
| 7 | `GET /api/wishlist` und `GET /api/trips` ohne Anmeldung | 401 |  |
| 8 | `/wishlist` und `/trips` ohne Anmeldung | Weiterleitung zum Login |  |
| 9 | Ein Zeichen im Cookie `nuxt-auth-session` ändern | abgemeldet |  |
| 10 | Login mit `?redirect=https://example.com` | Katalog, nicht die fremde Seite |  |
| 11 | Quelltext und Netzwerk-Tab nach `passwordHash` und `$scrypt$` durchsuchen | kein Treffer |  |
| 12 | Cookie `nuxt-auth-session` in den Entwicklertools | `HttpOnly` und `SameSite=Lax` |  |
