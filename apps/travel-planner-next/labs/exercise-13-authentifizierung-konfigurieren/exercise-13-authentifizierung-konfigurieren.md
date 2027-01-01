- [13. Authentifizierung konfigurieren](#13-authentifizierung-konfigurieren)
  - [13.1 Schemas für Benutzer und Anmeldung](#131-schemas-für-benutzer-und-anmeldung)
  - [13.2 Passwörter sicher speichern](#132-passwörter-sicher-speichern)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-13-authentifizierung-konfigurieren`

# 13. Authentifizierung konfigurieren

In dieser Aufgabe legen Sie die Grundlagen für die Anmeldung: die Regeln für Benutzerdaten und das sichere Speichern von Passwörtern.

**Ausgangslage**

- Die Tabelle `users` hat bereits die Spalte `password_hash`.
- `src/schemas/user.schema.ts` gehört zum Projekt. Es enthält die Regeln für Name, E-Mail und Passwort sowie den Typ `PublicUser` ohne Passwort.
- Alle Seiten arbeiten noch mit dem Testkonto Anna.

## 13.1 Schemas für Benutzer und Anmeldung

Erstellen Sie `src/schemas/auth.schema.ts` mit zwei Schemas. Übernehmen Sie die Regeln aus `userSchema`, statt sie zu wiederholen.

| Schema | Felder |
| --- | --- |
| `loginSchema` | `email` wie in `userSchema`, `password` darf nicht leer sein, `remember` als `boolean` |
| `registerSchema` | alle Felder aus `userSchema` ohne `id`, dazu `acceptTerms`, das `true` sein muss |

Leiten Sie die Typen `LoginValues` und `RegisterValues` ab.

**Akzeptanzkriterien**

- [ ] Die Mindestlänge des Passworts und das Format der E-Mail stehen nur in `user.schema.ts`.
- [ ] `loginSchema` prüft die Länge des Passworts **nicht**.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- `userSchema.shape.email` liefert die Regel eines einzelnen Feldes.
- `.omit({ id: true })` entfernt ein Feld, `.extend({ … })` ergänzt eines.
- Warum beim Login keine Mindestlänge? Ändern Sie die Regel später, könnten sich Benutzer mit einem kürzeren Passwort sonst nicht mehr anmelden.
- Dokumentation: [Zod: Objekte](https://zod.dev/api#objects)

<details>
<summary>Show solution</summary>
<p>

**/src/schemas/auth.schema.ts**

```ts
/* Imports */
import { z } from 'zod';

import { userSchema } from './user.schema';

/* Schemas */

/** Login-Formular. */
export const loginSchema = z.object({
  /** Wird wie bei der Registrierung getrimmt und kleingeschrieben. */
  email: userSchema.shape.email,
  // Beim Login keine Längenprüfung: Ein falsches Passwort meldet der Server
  password: z.string().min(1, 'Bitte gib dein Passwort ein.'),
  /** Sitzung über das Schließen des Browsers hinaus behalten. */
  remember: z.boolean(),
});

/** Registrierungsformular. */
export const registerSchema = userSchema.omit({ id: true }).extend({
  acceptTerms: z
    .boolean()
    .refine((accepted) => accepted, 'Bitte akzeptiere die Nutzungsbedingungen.'),
});

/* Types */

/** Geprüfte Login-Daten (nach Trimmen/Kleinschreibung). */
export type LoginValues = z.infer<typeof loginSchema>;

/** Geprüfte Registrierungsdaten. */
export type RegisterValues = z.infer<typeof registerSchema>;
```

</p>
</details>

## 13.2 Passwörter sicher speichern

1. Erstellen Sie `src/lib/password.ts` mit zwei Funktionen auf Basis von `scrypt` aus `node:crypto`:
   - `hashPassword(password)` liefert einen Text für die Spalte `password_hash`.
   - `verifyPassword(password, stored)` liefert `true`, wenn das Passwort zum gespeicherten Text passt.
2. Verwenden Sie für jedes Passwort ein eigenes zufälliges Salt mit 16 Byte.
3. Speichern Sie alles, was Sie zum Prüfen brauchen, in einem Text: `scrypt$N$r$p$<salt>$<hash>`. Verwenden Sie die Werte `N = 2 ** 17`, `r = 8` und `p = 1`.
4. Vergleichen Sie die Hashes mit `timingSafeEqual`.
5. Prüfen Sie Ihre Funktionen mit einer Datei `check.ts` im Hauptordner des Projekts:

   ```ts
   import { hashPassword, verifyPassword } from './src/lib/password';

   const hash = await hashPassword('reiselust2026');
   console.log(hash);
   console.log('richtig:', await verifyPassword('reiselust2026', hash));
   console.log('falsch:', await verifyPassword('Reiselust2026', hash));
   console.log('Testkonto:', await verifyPassword('kein-passwort', 'kein-passwort'));
   ```

   ```bash
   pnpm exec jiti check.ts
   ```

6. Löschen Sie `check.ts` danach wieder.

**Akzeptanzkriterien**

- [ ] Die Ausgabe zeigt `richtig: true`, `falsch: false` und `Testkonto: false`.
- [ ] Bei einem zweiten Aufruf ist der Hash ein anderer, obwohl das Passwort gleich ist.
- [ ] Das Passwort kommt im gespeicherten Text nicht vor.
- [ ] `check.ts` ist gelöscht.

**Hinweise**

- `scrypt` rechnet absichtlich lange und braucht viel Speicher. So kann niemand gestohlene Hashes schnell durchprobieren.
- Mit diesen Werten braucht `scrypt` 128 MB. Setzen Sie die Option `maxmem` höher, zum Beispiel auf `256 * 1024 * 1024`. Sonst bricht der Aufruf ab.
- `scrypt` arbeitet mit einem Callback. Machen Sie daraus ein Promise. `scryptSync` würde den Server für alle anderen Anfragen anhalten.
- `buffer.toString('base64url')` und `Buffer.from(text, 'base64url')` wandeln zwischen Bytes und Text um.
- `timingSafeEqual` verlangt zwei gleich lange Werte. Prüfen Sie die Länge vorher.
- Die Parameter stehen im gespeicherten Text. Erhöhen Sie sie später, bleiben alte Passwörter prüfbar.
- Dokumentation: [scrypt](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback), [OWASP: Passwörter speichern](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

<details>
<summary>Show solution</summary>
<p>

**/src/lib/password.ts**

```ts
/* Imports */
import { randomBytes, scrypt, type ScryptOptions, timingSafeEqual } from 'node:crypto';

/* Constants */

/** Kostenparameter (OWASP-Empfehlung für scrypt: N = 2^17, r = 8, p = 1). */
const PARAMS = { N: 2 ** 17, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
/** Speicherobergrenze für scrypt; N = 2^17 mit r = 8 braucht 128 MB. */
const MAX_MEMORY = 256 * 1024 * 1024;

/* Functions */

/** `scrypt` als Promise. */
function deriveKey(password: string, salt: Buffer, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFC'), salt, KEY_LENGTH, options, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

/**
 * Erzeugt den Hash eines Passworts.
 *
 * @param password - Passwort im Klartext
 * @returns Text zum Speichern in `users.password_hash`
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt, { ...PARAMS, maxmem: MAX_MEMORY });
  return [
    'scrypt',
    PARAMS.N,
    PARAMS.r,
    PARAMS.p,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

/**
 * Prüft ein Passwort gegen einen gespeicherten Hash.
 *
 * @param password - Eingegebenes Passwort
 * @param stored - Gespeicherter Hash aus {@link hashPassword}
 * @returns `true`, wenn das Passwort passt; bei unbekanntem Format `false`
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, n, r, p, salt, hash] = stored.split('$');
  if (algorithm !== 'scrypt' || !salt || !hash) return false;

  const expected = Buffer.from(hash, 'base64url');
  const key = await deriveKey(password, Buffer.from(salt, 'base64url'), {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MAX_MEMORY,
  });
  return key.length === expected.length && timingSafeEqual(key, expected);
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-12-wishlist-nach-aenderungen-aktualisieren origin/solution-13-authentifizierung-konfigurieren
```
