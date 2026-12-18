/**
 * WishlistEntryForm – Formular für eigene Wishlist-Einträge (Anlegen und Bearbeiten).
 *
 * @remarks
 * react-hook-form mit `wishlistFormSchema` (Zod). Die Saison wird über Chips
 * (Radiobuttons) gewählt, die Reisedauer wahlweise über {@link DurationPresets}
 * oder direkt in den Zahlenfeldern. Was mit den Werten passiert, entscheidet die
 * aufrufende Komponente über `onSubmit` – so dient dasselbe Formular zum
 * Anlegen und später zum Bearbeiten.
 */

/* Imports */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { FormError } from '@/components/FormError';
import { InputField } from '@/components/InputField';
import { TextAreaField } from '@/components/TextAreaField';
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
  /** Speichert die geprüften Werte; ein Fehler wird als `formError` angezeigt. */
  onSubmit: (values: WishlistFormValues) => Promise<void> | void;
  /** Formularweiter Fehler, z. B. vom Server. */
  formError?: string | null;
}

/* Component */
export function WishlistEntryForm({
  defaultValues = EMPTY_WISHLIST_FORM,
  submitLabel,
  onSubmit,
  formError,
}: WishlistEntryFormProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WishlistFormInput, unknown, WishlistFormValues>({
    resolver: zodResolver(wishlistFormSchema),
    defaultValues,
  });

  /* Derived Values */
  const duration = watch('duration');
  const durationMax = watch('durationMax');
  const descriptionLength = watch('description').length;

  /* Functions / Event Handlers */
  function handlePresetSelect(min: number, max: number) {
    // Eine Kachel setzt zwei Felder; danach beide neu prüfen
    setValue('duration', min, { shouldValidate: true, shouldDirty: true });
    setValue('durationMax', max, { shouldValidate: true, shouldDirty: true });
  }

  /* Render */
  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormError message={formError} />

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
        label="Bild-URL"
        type="url"
        placeholder="https://…"
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary cursor-pointer py-destination text-[15px] disabled:opacity-60"
      >
        {isSubmitting ? 'Wird gespeichert …' : submitLabel}
      </button>
    </form>
  );
}
