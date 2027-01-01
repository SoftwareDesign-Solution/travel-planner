- [11. Formular für eigene Ziele mit Validierung erstellen](#11-formular-für-eigene-ziele-mit-validierung-erstellen)
  - [11.1 Eigenes Ziel anlegen](#111-eigenes-ziel-anlegen)
  - [11.2 Einträge bearbeiten](#112-einträge-bearbeiten)

Bearbeitungszeit: 70 Minuten

The solution branch for the whole lab is `solution-11-formular-fuer-eigene-ziele-mit-validierung-erstellen`

# 11. Formular für eigene Ziele mit Validierung erstellen

In dieser Aufgabe legen Benutzer eigene Reiseziele an und bearbeiten ihre Wishlist-Einträge. Die Eingaben prüfen Sie zweimal mit demselben Schema: im Browser und auf dem Server.

**Ausgangslage**

- Die Wishlist zeigt gemerkte Reiseziele. „Bearbeiten“ ist noch ausgegraut.
- Die Pakete `react-hook-form` und `@hookform/resolvers` sind installiert.
- In `src/components/ui` finden Sie die Bausteine für das Formular: `InputField` und `TextAreaField` für Felder mit Beschriftung und Fehlermeldung, `FormError` für allgemeine Fehler und `Modal` für den Dialog.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt:
  - `DurationPresets` bietet Kacheln für übliche Reisedauern.
  - `AddWishlistEntryButton` öffnet den Dialog, den Sie in 11.1 erstellen. Bis dahin meldet TypeScript dort einen fehlenden Import.
- `wishlist-entry-form.html` im Lab-Ordner ist die Vorlage für das Formular mit allen Feldern.

## 11.1 Eigenes Ziel anlegen

1. Erstellen Sie in `src/schemas/wishlist.schema.ts` das Schema `wishlistFormSchema` mit deutschen Fehlermeldungen:

   | Feld | Regel |
   | --- | --- |
   | `title`, `country` | nicht leer |
   | `description` | 10 bis 500 Zeichen |
   | `season` | eine der vier Saisons |
   | `tags` | Text mit Kommas; daraus wird eine Liste ohne Duplikate mit höchstens 8 Einträgen |
   | `price` | Zahl, nicht negativ |
   | `duration` | ganze Zahl, mindestens 1 |
   | `durationMax` | optional, ganze Zahl, größer als `duration` |
   | `imageUrl` | gültige Adresse |

2. Leiten Sie zwei Typen ab: `WishlistFormInput` für die Rohwerte des Formulars und `WishlistFormValues` für die geprüften Werte.
3. Ergänzen Sie im Wishlist-Service die Funktion `createOwnWishlistEntry(values, userId)`.
4. Erstellen Sie die Server Action `createWishlistEntry` für `useActionState`. Sie prüft die Rohwerte **erneut** mit `wishlistFormSchema` und liefert einen `WishlistFormState` mit `success`, `error` oder `fieldErrors`.
5. Erstellen Sie im Ordner `src/components/wishlist` die Client Component `WishlistEntryForm` nach der Vorlage `wishlist-entry-form.html`. Verwenden Sie die Bausteine aus `src/components/ui` und `DurationPresets`, statt Label und Fehlermeldung nachzubauen:
   - React Hook Form prüft die Felder mit `wishlistFormSchema`.
   - Erst wenn alles gültig ist, ruft das Formular die Action auf. Sie kommt als Prop `action`.
   - Fehler vom Server erscheinen an denselben Feldern wie Fehler aus dem Browser.
   - Nach dem Speichern ruft das Formular `onSuccess` auf.
   - Eine Kachel aus `DurationPresets` füllt beide Felder für die Dauer.
6. Erstellen Sie im selben Ordner den `AddWishlistEntryDialog`. Er zeigt das Formular im `Modal`, schließt sich nach dem Speichern und führt zur Wishlist.
7. Ersetzen Sie im `AppHeader` den Button „+ Ziel hinzufügen“ durch den `AddWishlistEntryButton`.

**Akzeptanzkriterien**

- [ ] „+ Ziel hinzufügen“ öffnet den Dialog. Escape schließt ihn.
- [ ] Senden Sie das leere Formular ab, stehen die Meldungen an den Feldern. Im Netzwerk-Tab gibt es keine Anfrage.
- [ ] Ist die Höchstdauer kleiner als die Dauer, erscheint die Meldung am Feld „Höchstdauer“.
- [ ] Ein gültiges Ziel erscheint nach dem Speichern in der Wishlist. Die Karte hat keinen Link zu einer Detailseite.
- [ ] In der Tabelle `wishlist` sind `destination_id`, `slug` und `details` bei diesem Eintrag leer. Aus `See, Sport, See` wurden zwei Tags.
- [ ] Ersetzen Sie in `createWishlistEntry` zum Test `safeParse(input)` durch `safeParse({ ...input, title: '' })`, erscheint die Meldung vom Server am Feld „Titel“. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- Verwenden Sie als Bild zum Beispiel die `imageUrl` eines Reiseziels aus `destinations.json`. `next/image` lädt nur Bilder von freigegebenen Servern. Bei anderen Adressen bricht die Wishlist mit einem Fehler ab.
- `z.input<typeof schema>` ist der Typ **vor** der Prüfung, `z.infer<typeof schema>` der Typ **danach**. Bei `tags` unterscheiden sie sich.
- `.refine(…)` prüft mehrere Felder gemeinsam. `path` legt fest, an welchem Feld die Meldung erscheint.
- `register('price', { valueAsNumber: true })` liefert eine Zahl. Bei einem leeren Feld ist sie `NaN`.
- `z.flattenError(error).fieldErrors` liefert die Meldungen je Feld als Liste.
- `useActionState(action, {})` liefert Zustand, Aufruf und Ladezustand. Rufen Sie `formAction` in `startTransition` auf, weil `handleSubmit` außerhalb einer Transition läuft.
- `setError` übernimmt die Fehler vom Server in React Hook Form. Dafür brauchen Sie `useEffect`.
- Verwenden Sie in der Action kein `redirect`. Der Dialog liegt im Header und bliebe sonst offen.
- Dokumentation: [Formulare](https://nextjs.org/docs/app/guides/forms), [useActionState](https://react.dev/reference/react/useActionState), [useForm](https://react-hook-form.com/docs/useform)

<details>
<summary>Show solution</summary>
<p>

**/src/schemas/wishlist.schema.ts** (Ergänzung; `SEASONS` kommt aus `./destination.schema`)

```ts
/** Höchstanzahl an Tags je Eintrag. */
export const WISHLIST_MAX_TAGS = 8;

/** Formular zum Anlegen und Bearbeiten eines Wishlist-Eintrags. */
export const wishlistFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Bitte gib einen Titel ein.'),
    country: z.string().trim().min(1, 'Bitte gib ein Land ein.'),
    description: z
      .string()
      .trim()
      .min(10, 'Die Beschreibung muss mindestens 10 Zeichen lang sein.')
      .max(500, 'Die Beschreibung darf höchstens 500 Zeichen lang sein.'),
    season: z.enum(SEASONS, 'Bitte wähle eine Saison.'),
    tags: z
      .string()
      .transform((value) => [
        ...new Set(
          value
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        ),
      ])
      .pipe(z.array(z.string()).max(WISHLIST_MAX_TAGS, `Höchstens ${WISHLIST_MAX_TAGS} Tags.`)),
    price: z
      .number({ error: 'Bitte gib einen Preis ein.' })
      .nonnegative('Der Preis darf nicht negativ sein.'),
    duration: z
      .int({ error: 'Bitte gib die Dauer in ganzen Tagen ein.' })
      .positive('Die Dauer muss mindestens 1 Tag betragen.'),
    durationMax: z
      .int({ error: 'Bitte gib die Höchstdauer in ganzen Tagen ein.' })
      .positive('Die Höchstdauer muss mindestens 1 Tag betragen.')
      .optional(),
    imageUrl: z.url('Bitte gib eine gültige Bild-URL ein (https://…).'),
  })
  .refine((entry) => entry.durationMax === undefined || entry.durationMax > entry.duration, {
    path: ['durationMax'],
    message: 'Die Höchstdauer muss länger als die Dauer sein.',
    // Ohne `when` liefe die Prüfung erst, wenn ALLE Felder gültig sind – der Hinweis
    // käme dann erst ganz am Ende. So reicht es, dass Dauer und Höchstdauer gültig sind.
    when: (payload) =>
      payload.issues.every(
        (issue) => issue.path?.[0] !== 'duration' && issue.path?.[0] !== 'durationMax',
      ),
  });
```

**/src/schemas/wishlist.schema.ts** (Typen)

```ts
/** Geprüfte Formularwerte (Tags als Liste). */
export type WishlistFormValues = z.infer<typeof wishlistFormSchema>;
/** Rohwerte des Formulars für React Hook Form (Tags als Text). */
export type WishlistFormInput = z.input<typeof wishlistFormSchema>;
```

**/src/services/wishlist.service.ts** (Ergänzung)

```ts
/**
 * Legt einen eigenen Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
 *
 * @param values - Geprüfte Formularwerte (`wishlistFormSchema`)
 * @param userId - ID des angemeldeten Benutzers
 * @returns Der angelegte Eintrag
 */
export async function createOwnWishlistEntry(
  values: WishlistFormValues,
  userId: number,
): Promise<Wishlist> {
  const [row] = await db
    .insert(wishlist)
    .values({ ...values, userId })
    .returning();
  return toWishlist(row);
}
```

**/src/actions/wishlist.actions.ts** (Ergänzung)

```ts
/** Zustand des Wishlist-Formulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface WishlistFormState {
  /** Gespeichert; das Formular ruft `onSuccess` auf. */
  success?: boolean;

/** Erste Meldung je Feld aus einer fehlgeschlagenen Prüfung mit `wishlistFormSchema`. */
function toFieldErrors(
  fieldErrors: Partial<Record<string, string[]>>,
): WishlistFormState['fieldErrors'] {
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
  );
}

/**
 * Legt einen eigenen Wishlist-Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function createWishlistEntry(
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  const { userId } = await verifySession();

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    await createOwnWishlistEntry(parsed.data, userId);
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/wishlist');
  return { success: true };
}
```

**/src/components/wishlist/WishlistEntryForm.tsx**

```tsx
'use client';

/* Imports */
import { zodResolver } from '@hookform/resolvers/zod';
import { startTransition, useActionState, useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import type { WishlistFormState } from '@/actions/wishlist.actions';

import { FormError } from '@/components/ui/FormError';
import { InputField } from '@/components/ui/InputField';
import { TextAreaField } from '@/components/ui/TextAreaField';
import { SEASONS } from '@/schemas/destination.schema';
import {
  WISHLIST_MAX_TAGS,
  type WishlistFormInput,
  wishlistFormSchema,
  type WishlistFormValues,
} from '@/schemas/wishlist.schema';

import { DurationPresets } from './DurationPresets';

/* Constants */

/** Startwerte für einen neuen Eintrag. */
export const EMPTY_WISHLIST_FORM: WishlistFormInput = {
  title: '',
  country: '',
  description: '',
  season: 'Sommer',
  tags: '',
  price: Number.NaN,
  duration: Number.NaN,
  durationMax: undefined,
  imageUrl: '',
};

/** Leere Eingabe bei optionalen Zahlenfeldern als „nicht gesetzt“ werten. */
const toOptionalNumber = (value: unknown) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);

/* Props */
export interface WishlistEntryFormProps {
  /** Startwerte, z. B. aus `toWishlistFormInput(entry)` beim Bearbeiten. */
  defaultValues?: WishlistFormInput;
  /** Beschriftung des Absende-Buttons. */
  submitLabel: string;
  /** Server Action, die die Rohwerte prüft und speichert (für `useActionState`). */
  action: (previous: WishlistFormState, input: WishlistFormInput) => Promise<WishlistFormState>;
  /** Wird nach erfolgreichem Speichern aufgerufen, z. B. um den Dialog zu schließen. */
  onSuccess?: () => void;
}

/* Component */
export function WishlistEntryForm({
  defaultValues = EMPTY_WISHLIST_FORM,
  submitLabel,
  action,
  onSuccess,
}: WishlistEntryFormProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const {
    register,
    handleSubmit,
    setValue,
    control,
    getValues,
    setError,
    formState: { errors },
  } = useForm<WishlistFormInput, unknown, WishlistFormValues>({
    resolver: zodResolver(wishlistFormSchema),
    defaultValues,
  });
  const [state, formAction, isPending] = useActionState(action, {});
  // Zuletzt verarbeitete Antwort, damit jede Antwort nur einmal wirkt
  const handledStateRef = useRef(state);

  /* Derived Values */
  // `useWatch` statt `watch`: verträgt sich mit dem React Compiler
  const duration = useWatch({ control, name: 'duration' });
  const durationMax = useWatch({ control, name: 'durationMax' });
  const descriptionLength = useWatch({ control, name: 'description' }).length;

  /* Functions / Event Handlers */
  function handlePresetSelect(min: number, max: number) {
    // Eine Kachel setzt zwei Felder; danach beide neu prüfen
    setValue('duration', min, { shouldValidate: true, shouldDirty: true });
    setValue('durationMax', max, { shouldValidate: true, shouldDirty: true });
  }

  // Erst nach erfolgreicher Prüfung im Browser an den Server schicken
  const handleValidSubmit = handleSubmit(() => {
    startTransition(() => formAction(getValues()));
  });

  /* Effects */
  useEffect(() => {
    if (state === handledStateRef.current) return;
    handledStateRef.current = state;

    // Feldfehler vom Server an dieselbe Stelle wie Fehler aus dem Browser
    for (const [field, message] of Object.entries(state.fieldErrors ?? {})) {
      if (message) setError(field as keyof WishlistFormInput, { type: 'server', message });
    }
    if (state.success) onSuccess?.();
  }, [state, setError, onSuccess]);

  /* Render */
  return (
    <form className="flex flex-col gap-5" onSubmit={handleValidSubmit} noValidate>
      <FormError message={state.error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Titel"
          placeholder="z. B. Gardasee"
          error={errors.title?.message}
          {...register('title')}
        />
        <InputField
          label="Land"
          placeholder="z. B. Italien"
          autoComplete="country-name"
          error={errors.country?.message}
          {...register('country')}
        />
      </div>

      <TextAreaField
        label="Beschreibung"
        placeholder="Was macht das Ziel besonders?"
        error={errors.description?.message}
        hint={
          <p className="text-right font-mono text-[11px] text-ink-mute">
            {descriptionLength} / 500
          </p>
        }
        {...register('description')}
      />

      <fieldset>
        <legend className="label-cap mb-2">Saison</legend>
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((season) => (
            // Radiobutton als Chip: Tastatur (Pfeiltasten) und Screenreader wie bei normalen Radios
            <label
              key={season}
              className="chip has-checked:border-teal has-checked:bg-teal-soft has-checked:text-teal-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
            >
              <input type="radio" value={season} className="sr-only" {...register('season')} />
              {season}
            </label>
          ))}
        </div>
        {errors.season && (
          <p role="alert" className="error-msg">
            <span aria-hidden="true">!</span> {errors.season.message}
          </p>
        )}
      </fieldset>

      <DurationPresets
        duration={duration}
        durationMax={durationMax}
        onSelect={handlePresetSelect}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <InputField
          label="Dauer (Tage)"
          type="number"
          min={1}
          inputMode="numeric"
          error={errors.duration?.message}
          {...register('duration', { valueAsNumber: true })}
        />
        <InputField
          label="Höchstdauer (optional)"
          type="number"
          min={1}
          inputMode="numeric"
          error={errors.durationMax?.message}
          {...register('durationMax', { setValueAs: toOptionalNumber })}
        />
        <InputField
          label="Preis ab (€)"
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          error={errors.price?.message}
          {...register('price', { valueAsNumber: true })}
        />
      </div>

      <InputField
        label={`Tags (kommagetrennt, höchstens ${WISHLIST_MAX_TAGS})`}
        placeholder="z. B. See, Sport, Kulinarik"
        error={errors.tags?.message}
        {...register('tags')}
      />

      <InputField
        label="Bild-URL"
        type="url"
        placeholder="https://…"
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <button
        type="submit"
        disabled={isPending}
        className="btn-primary cursor-pointer py-4.5 text-[15px] disabled:opacity-60"
      >
        {isPending ? 'Wird gespeichert …' : submitLabel}
      </button>
    </form>
  );
}
```

**/src/components/wishlist/AddWishlistEntryDialog.tsx**

```tsx
'use client';

/* Imports */
import { useRouter } from 'next/navigation';

import { createWishlistEntry } from '@/actions/wishlist.actions';

import { Modal } from '../ui/Modal';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface AddWishlistEntryDialogProps {
  /** Dialog geöffnet. */
  open: boolean;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function AddWishlistEntryDialog({ open, onClose }: AddWishlistEntryDialogProps) {
  /* Hooks */
  const router = useRouter();

  /* Functions / Event Handlers */
  function handleSuccess() {
    onClose();
    router.push('/wishlist');
  }

  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Ziel hinzufügen">
      <WishlistEntryForm
        submitLabel="Zur Wishlist hinzufügen"
        action={createWishlistEntry}
        onSuccess={handleSuccess}
      />
    </Modal>
  );
}
```

**/src/components/AppHeader.tsx**

```diff
 
 import { NavLink } from './ui/NavLink';
+import { AddWishlistEntryButton } from './wishlist/AddWishlistEntryButton';
 
 /* Component */
…
           <button type="button" className="btn-ghost cursor-pointer">
             <span aria-hidden="true">✦ </span>KI-Vorschläge
           </button>
-          <button type="button" className="btn-primary cursor-pointer">
-            + Ziel hinzufügen
-          </button>
+          <AddWishlistEntryButton />
           <button type="button" className="btn-ghost cursor-pointer">
             Anmelden
           </button>
```

</p>
</details>

## 11.2 Einträge bearbeiten

1. Ergänzen Sie in `wishlist.schema.ts` die Funktion `toWishlistFormInput(entry)`. Sie wandelt einen Eintrag in Startwerte für das Formular um.
2. Ergänzen Sie im Wishlist-Service die Funktion `replaceWishlistEntry(id, userId, values)`. Sie ändert nur Einträge des angegebenen Benutzers und liefert `null`, wenn es keinen passenden gibt.
3. Erstellen Sie die Server Action `editWishlistEntry(id, previous, input)`.
4. Erstellen Sie in `src/components/wishlist` den `EditWishlistEntryDialog` mit demselben Formular. Nach dem Speichern schließt er sich.
5. Öffnen Sie den Dialog über den Button „Bearbeiten“ in `WishlistEntryActions`. Die Startwerte bereitet die Wishlist-Seite auf dem Server vor.

**Akzeptanzkriterien**

- [ ] Der Dialog öffnet sich mit allen Werten des Eintrags. Die Tags stehen als Text im Feld.
- [ ] Nach dem Speichern zeigt die Karte sofort die neuen Werte.
- [ ] Leeren Sie die „Höchstdauer“, ist `duration_max` danach in der Datenbank leer.
- [ ] Bearbeiten Sie eine Kopie aus dem Katalog, bleibt der Katalog unverändert.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- `editWishlistEntry.bind(null, id)` gibt der Action die ID mit. `useActionState` ruft sie danach wie gewohnt mit Zustand und Werten auf.
- Die gebundene ID kommt aus dem Browser und lässt sich dort ändern. Deshalb gehört `userId` in die Bedingung der Abfrage.
- Drizzle überspringt Felder mit dem Wert `undefined`. Setzen Sie eine geleerte Höchstdauer ausdrücklich auf `null`.
- **Prisma statt Drizzle:** Verwenden Sie `updateMany`, weil `update` nur eindeutige Felder als Bedingung erlaubt.
- Dokumentation: [Argumente mit bind übergeben](https://nextjs.org/docs/app/guides/forms#passing-additional-arguments), [Update mit Drizzle](https://orm.drizzle.team/docs/update)

<details>
<summary>Show solution</summary>
<p>

**/src/schemas/wishlist.schema.ts** (Ergänzung)

```ts
/**
 * Bereitet einen Eintrag als Startwerte für das Bearbeiten-Formular auf.
 *
 * @param entry - Vorhandener Wishlist-Eintrag
 * @returns Formularwerte mit Tags als kommagetrenntem Text
 */
export function toWishlistFormInput(entry: Wishlist): WishlistFormInput {
  return {
    title: entry.title,
    country: entry.country,
    description: entry.description,
    season: entry.season,
    tags: entry.tags.join(', '),
    price: entry.price,
    duration: entry.duration,
    durationMax: entry.durationMax,
    imageUrl: entry.imageUrl,
  };
}
```

**/src/services/wishlist.service.ts** (Ergänzung)

```ts
/**
 * Ersetzt die Formularfelder eines Eintrags („Bearbeiten“, `PUT`-Semantik).
 *
 * @param id - ID des Eintrags
 * @param userId - ID des angemeldeten Benutzers
 * @param values - Geprüfte Formularwerte
 * @returns Geänderter Eintrag; `null`, wenn es ihn nicht gibt oder er einem anderen gehört
 */
export async function replaceWishlistEntry(
  id: number,
  userId: number,
  values: WishlistFormValues,
): Promise<Wishlist | null> {
  const data = { ...values, durationMax: values.durationMax ?? null };

  const [row] = await db
    .update(wishlist)
    .set(data)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning();
  return row ? toWishlist(row) : null;
}
```

**/src/actions/wishlist.actions.ts** (Ergänzung)

```ts
/**
 * Speichert die geänderten Felder eines Wishlist-Eintrags („Bearbeiten“).
 *
 * @param id - ID des Eintrags (per `bind` gebunden)
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function editWishlistEntry(
  id: number,
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  const { userId } = await verifySession();

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const entry = await replaceWishlistEntry(id, userId, parsed.data);
    if (!entry) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Änderungen konnten nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/wishlist');
  return { success: true };
}
```

**/src/components/wishlist/EditWishlistEntryDialog.tsx**

```tsx
'use client';

/* Imports */
import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import { editWishlistEntry } from '@/actions/wishlist.actions';

import { Modal } from '../ui/Modal';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface EditWishlistEntryDialogProps {
  /** ID des zu bearbeitenden Eintrags. */
  id: number;
  /** Startwerte aus `toWishlistFormInput(entry)`. */
  defaultValues: WishlistFormInput;
  /** Dialog geöffnet. */
  open: boolean;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function EditWishlistEntryDialog({
  id,
  defaultValues,
  open,
  onClose,
}: EditWishlistEntryDialogProps) {
  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Eintrag bearbeiten">
      <WishlistEntryForm
        defaultValues={defaultValues}
        submitLabel="Änderungen speichern"
        // ID vorab binden: (state, values) => editWishlistEntry(id, state, values)
        action={editWishlistEntry.bind(null, id)}
        onSuccess={onClose}
      />
    </Modal>
  );
}
```

**/src/components/wishlist/WishlistEntryActions.tsx**

```tsx
'use client';

/* Imports */
import { useState, useTransition } from 'react';

import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import { removeWishlistEntry } from '@/actions/wishlist.actions';

import { EditDeleteActions } from '../ui/EditDeleteActions';
import { EditWishlistEntryDialog } from './EditWishlistEntryDialog';

/* Props */
export interface WishlistEntryActionsProps {
  /** ID des Wishlist-Eintrags. */
  id: number;
  /** Name des Eintrags für den Screenreader. */
  title: string;
  /** Startwerte für „Bearbeiten“ (`toWishlistFormInput(entry)`). */
  formValues: WishlistFormInput;
}

/* Component */
export function WishlistEntryActions({ id, title, formValues }: WishlistEntryActionsProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  /* Functions / Event Handlers */
  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await removeWishlistEntry(id);
      if (result.error) setError(result.error);
    });
  }

  /* Render */
  return (
    <div>
      <EditDeleteActions
        title={title}
        onEdit={() => setIsEditing(true)}
        deleting={isPending}
        onDelete={handleDelete}
      />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
      <EditWishlistEntryDialog
        id={id}
        defaultValues={formValues}
        open={isEditing}
        onClose={() => setIsEditing(false)}
      />
    </div>
  );
}
```

**/src/app/(main)/(protected)/wishlist/page.tsx**

```diff
 import { WishlistEntryActions } from '@/components/wishlist/WishlistEntryActions';
 import { verifySession } from '@/lib/session';
+import { toWishlistFormInput } from '@/schemas/wishlist.schema';
 import { getWishlist } from '@/services/wishlist.service';
 import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
…
               // Nur Kopien aus dem Katalog haben eine Detailseite
               getHref={(entry) => (entry.destinationId ? `/destinations/${entry.slug}` : undefined)}
-              renderActions={(entry) => <WishlistEntryActions id={entry.id} title={entry.title} />}
+              renderActions={(entry) => (
+                <WishlistEntryActions
+                  id={entry.id}
+                  title={entry.title}
+                  formValues={toWishlistFormInput(entry)}
+                />
+              )}
             />
           )}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-10-crud-funktionen-fuer-die-wishlist-implementieren origin/solution-11-formular-fuer-eigene-ziele-mit-validierung-erstellen
```
