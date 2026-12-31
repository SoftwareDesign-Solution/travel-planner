/**
 * WishlistEntryForm – Formular für eigene Wishlist-Einträge (Anlegen und Bearbeiten).
 *
 * @remarks
 * react-hook-form mit `wishlistFormSchema` (Zod). Die Saison wird über Chips
 * (Radiobuttons) gewählt, die Reisedauer wahlweise über {@link DurationPresets}
 * oder direkt in den Zahlenfeldern. Was mit den Werten passiert, entscheidet die
 * aufrufende Komponente über `onSubmit` – so dient dasselbe Formular zum
 * Anlegen und später zum Bearbeiten.
 *
 * Next.js: React Hook Form mit `useActionState`. Die aufrufende Komponente gibt
 * statt `onSubmit` eine Server Action als `action` mit:
 * 1. React Hook Form prüft beim Tippen und Absenden mit `wishlistFormSchema`.
 * 2. Erst wenn alles passt, ruft `handleSubmit` die Action in einer Transition
 *    auf. Übergeben werden die Rohwerte (`getValues()`, Tags noch als Text),
 *    weil der Server sie mit demselben Schema erneut prüft – dem Browser wird
 *    nie vertraut.
 * 3. Die Antwort landet in `state`: Feldfehler vom Server überträgt `setError`
 *    an dieselbe Stelle wie Fehler aus dem Browser, bei Erfolg folgt `onSuccess`.
 * `isPending` aus `useActionState` ersetzt `isSubmitting` von React Hook Form.
 */

'use client';

/* Imports */
import { zodResolver } from '@hookform/resolvers/zod';
// import { useForm, useWatch } from 'react-hook-form';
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

//import { DurationPresets } from './DurationPresets';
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
  // /** Speichert die geprüften Werte; ein Fehler wird als `formError` angezeigt. */
  // onSubmit: (values: WishlistFormValues) => Promise<void> | void;
  // /** Formularweiter Fehler, z. B. vom Server. */
  // formError?: string | null;
  /** Server Action, die die Rohwerte prüft und speichert (für `useActionState`). */
  action: (previous: WishlistFormState, input: WishlistFormInput) => Promise<WishlistFormState>;
  /** Wird nach erfolgreichem Speichern aufgerufen, z. B. um den Dialog zu schließen. */
  onSuccess?: () => void;
}

/* Component */
export function WishlistEntryForm({
  defaultValues = EMPTY_WISHLIST_FORM,
  submitLabel,
  // onSubmit,
  // formError,
  action,
  onSuccess,
}: WishlistEntryFormProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const {
    register,
    handleSubmit,
    setValue,
    // watch,
    control,
    // formState: { errors, isSubmitting },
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
  // Vorher: `watch(…)` – der React Compiler kann Komponenten mit `watch` nicht optimieren
  // (ESLint react-hooks/incompatible-library); `useWatch` ist dafür gedacht
  // const duration = watch('duration');
  // const durationMax = watch('durationMax');
  // const descriptionLength = watch('description').length;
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
    // <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
    <form className="flex flex-col gap-5" onSubmit={handleValidSubmit} noValidate>
      {/* <FormError message={formError} /> */}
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

      <DurationPresets duration={duration} durationMax={durationMax} onSelect={handlePresetSelect} />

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
        // Vor Phase 11a: label="Bild-URL" (Pflichtfeld)
        label="Bild-URL (optional)"
        type="url"
        placeholder="https://…"
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <button
        type="submit"
        // disabled={isSubmitting}
        disabled={isPending}
        className="btn-primary cursor-pointer py-4.5 text-[15px] disabled:opacity-60"
      >
        {/* {isSubmitting ? 'Wird gespeichert …' : submitLabel} */}
        {isPending ? 'Wird gespeichert …' : submitLabel}
      </button>
    </form>
  );
}
