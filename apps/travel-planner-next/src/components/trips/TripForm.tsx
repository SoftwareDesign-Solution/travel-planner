/**
 * TripForm – Formular „Reise planen“ bzw. „Reise bearbeiten“.
 *
 * @remarks
 * Aufbau wie {@link WishlistEntryForm}: React Hook Form prüft im Browser mit
 * `createTripFormSchema`, erst danach ruft `handleSubmit` die Server Action mit
 * den Rohwerten auf (`useActionState`). Der Server prüft mit demselben Schema
 * erneut; Feldfehler von dort landen per `setError` am selben Feld.
 *
 * Das Schema hängt vom heutigen Tag ab. Den gibt die Seite auf dem Server vor
 * (`today`), damit Browser und Server dieselbe Regel anwenden; beim Bearbeiten
 * kommt das bisherige Startdatum dazu. Unter den Notizen steht ein Hinweis zu
 * Nächten und empfohlener Dauer.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

'use client';

/* Imports */
import { zodResolver } from '@hookform/resolvers/zod';
import { startTransition, useActionState, useEffect, useMemo, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import type { TripFormState } from '@/actions/trip.actions';

import { FormError } from '@/components/ui/FormError';
import { InputField } from '@/components/ui/InputField';
import { TextAreaField } from '@/components/ui/TextAreaField';
import {
  createTripFormSchema,
  isoDateSchema,
  type TripFormInput,
  type TripFormValues,
} from '@/schemas/trip.schema';
import { formatDuration } from '@/utils/format-duration';
import { countNights, formatNights, getDurationFit } from '@/utils/trip-dates';

/* Props */
export interface TripFormProps {
  /** Startwerte, z. B. `{ wishlistId, startDate: '', endDate: '', notes: '' }`. */
  defaultValues: TripFormInput;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
  /** Bisheriges Startdatum beim Bearbeiten. */
  originalStartDate?: string;
  /** Empfohlene Dauer des Ziels in Tagen (für den Hinweis unter den Notizen). */
  duration: number;
  /** Optionale Höchstdauer des Ziels in Tagen. */
  durationMax?: number;
  /** Server Action, die die Rohwerte prüft und speichert (für `useActionState`). */
  action: (previous: TripFormState, input: TripFormInput) => Promise<TripFormState>;
  /** Wird nach erfolgreichem Speichern aufgerufen, z. B. um den Dialog zu schließen. */
  onSuccess?: () => void;
}

/* Component */
export function TripForm({
  defaultValues,
  today,
  originalStartDate,
  duration,
  durationMax,
  action,
  onSuccess,
}: TripFormProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const schema = useMemo(
    () => createTripFormSchema({ today, originalStartDate }),
    [today, originalStartDate],
  );
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setError,
    formState: { errors },
  } = useForm<TripFormInput, unknown, TripFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const [state, formAction, isPending] = useActionState(action, {});
  // Zuletzt verarbeitete Antwort, damit jede Antwort nur einmal wirkt
  const handledStateRef = useRef(state);

  /* Derived Values */
  // `useWatch` statt `watch`: verträgt sich mit dem React Compiler (siehe WishlistEntryForm)
  const startDate = useWatch({ control, name: 'startDate' });
  const endDate = useWatch({ control, name: 'endDate' });
  const hasBothDates =
    isoDateSchema.safeParse(startDate).success && isoDateSchema.safeParse(endDate).success;
  const nights = hasBothDates ? countNights(startDate, endDate) : null;

  /* Functions / Event Handlers */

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
      if (message) setError(field as keyof TripFormInput, { type: 'server', message });
    }
    if (state.success) onSuccess?.();
  }, [state, setError, onSuccess]);

  /* Render */
  return (
    <form className="flex flex-col gap-5" onSubmit={handleValidSubmit} noValidate>
      <FormError message={state.error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Startdatum"
          type="date"
          error={errors.startDate?.message}
          {...register('startDate')}
        />
        <InputField
          label="Enddatum"
          type="date"
          // Kalender öffnet frühestens am Starttag (nur Hilfe, geprüft wird im Schema)
          min={startDate || undefined}
          error={errors.endDate?.message}
          {...register('endDate')}
        />
      </div>

      <TextAreaField
        label="Notizen"
        placeholder="Unterkunft, Anreise, Ideen vor Ort …"
        error={errors.notes?.message}
        {...register('notes')}
      />

      {/* Hinweis zu Nächten und empfohlener Dauer; aria-live liest Änderungen vor */}
      <p aria-live="polite" className="font-mono text-[12.5px]">
        {nights !== null && nights > 0 && (
          <span className="text-teal-ink">
            <span aria-hidden="true">✓ </span>
            {formatNights(nights)} ·{' '}
            {
              {
                fits: 'passt zur empfohlenen Dauer',
                shorter: `kürzer als empfohlen (${formatDuration(duration, durationMax)})`,
                longer: `länger als empfohlen (${formatDuration(duration, durationMax)})`,
              }[getDurationFit(nights, duration, durationMax)]
            }
          </span>
        )}
        {nights !== null && nights <= 0 && (
          <span className="text-error-deep">
            <span aria-hidden="true">! </span>– Nächte · Zeitraum bitte prüfen
          </span>
        )}
      </p>

      <button
        type="submit"
        disabled={isPending}
        className="btn-primary cursor-pointer py-4.5 text-[15px] disabled:opacity-60"
      >
        {isPending ? 'Wird gespeichert …' : 'Reise speichern'}
      </button>
    </form>
  );
}
