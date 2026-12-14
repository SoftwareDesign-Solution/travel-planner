/**
 * RegisterPage – Registrierung mit Name, E-Mail und Passwort unter `/register`.
 *
 * @remarks
 * Formular mit react-hook-form und `registerSchema` (Zod), dazu eine Anzeige der
 * Passwortstärke. Nach erfolgreicher Registrierung ist der Benutzer direkt
 * angemeldet. Basics: direkter Aufruf des Auth-Service mit lokalem Fehlerzustand
 * (auskommentiert). Advanced: über den Redux-Thunk `registerUser`.
 */

/* Imports */
import { zodResolver } from '@hookform/resolvers/zod';
// import { useState } from 'react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router';

// import { AuthLayout, type AuthHero } from '@/app/layouts/AuthLayout';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { Checkbox } from '@/components/Checkbox';
import { FormError } from '@/components/FormError';
import { InputField } from '@/components/InputField';
import { PasswordField } from '@/components/PasswordField';
import {
  type RegisterFormValues,
  registerSchema,
  type RegisterValues,
} from '@/schemas/auth.schema';
import { PASSWORD_STRENGTH_LABELS, passwordStrength } from '@/utils/password-strength';

// import { register as registerAccount } from '../services/auth.service';
import type { RedirectState } from '../components/ProtectedRoutes';

import { clearAuthError, registerUser, selectAuthError } from '../store/auth.slice';

/* Constants */

// Foto und Claim stehen jetzt in layouts/auth-screens.ts (AuthLayout als Layout-Route)
// /** Foto für die linke Spalte (Reiseziel aus den Demodaten). */
// const HERO: AuthHero = {
//   imageUrl:
//     'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1600&q=85',
//   title: 'Amalfiküste',
//   country: 'Italien',
// };

const DEFAULT_VALUES: RegisterFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  acceptTerms: false,
};

/** Farben der drei Balken je Stärke-Stufe. */
const STRENGTH_BARS = [
  ['bg-line', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-teal'],
] as const;

/* Component */
export function RegisterPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const formError = useAppSelector(selectAuthError);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues, unknown, RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: DEFAULT_VALUES,
  });

  // /* State */
  // const [formError, setFormError] = useState<string | null>(null);

  /* Derived Values */
  // Ziel nach erfolgreicher Anmeldung: ursprüngliche Seite oder Katalog
  const redirectTo = (location.state as RedirectState | null)?.from ?? '/destinations';
  const strength = passwordStrength(watch('password'));

  /* Functions / Event Handlers */
  // async function onSubmit(values: RegisterValues) {
  //   setFormError(null);
  //   try {
  //     // Basics: Service direkt aufrufen; die Sitzung wird nicht gespeichert
  //     await registerAccount(values);
  //     await navigate('/destinations');
  //   } catch (error) {
  //     setFormError(error instanceof Error ? error.message : String(error));
  //   }
  // }

  async function onSubmit(values: RegisterValues) {
    const result = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(result)) {
      // await navigate('/destinations');
      // Zurück zur Seite, von der ProtectedRoutes umgeleitet hat
      await navigate(redirectTo, { replace: true });
    }
  }

  /* Effects */
  useEffect(() => {
    // Alte Fehlermeldung (z. B. vom Login) nicht mitnehmen
    dispatch(clearAuthError());
  }, [dispatch]);

  /* Render */
  return (
    <>
      {/* <AuthLayout */}
      {/* hero={HERO} */}
      {/* tone="coral" */}
      {/* claim="Drei Felder, dann planst du." */}
      {/* subline="Kostenlos für Schulungszwecke. Keine Kreditkarte." */}
      {/* > */}
      <div>
        <h1 className="font-display text-[44px] leading-none">Konto erstellen</h1>
        <p className="mt-3 text-[15px] text-ink-soft">
          Schon dabei?{' '}
          <Link
            to="/login"
            // Umleitungsziel von ProtectedRoutes beim Wechsel zwischen Login und Registrierung behalten
            state={location.state}
            className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
          >
            Zum Login
          </Link>
        </p>
      </div>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormError message={formError} />

        <div className="grid grid-cols-2 gap-3.5">
          <InputField
            label="Vorname"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <InputField
            label="Nachname"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <InputField
          label="E-Mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          label="Passwort"
          autoComplete="new-password"
          error={errors.password?.message}
          hint={
            <div className="mt-1 flex items-center gap-2.5" aria-live="polite">
              {STRENGTH_BARS[strength].map((color, index) => (
                <span key={index} className={`h-1 flex-1 rounded ${color}`} />
              ))}
              <span className="w-12 font-mono text-[11px] text-ink-soft">
                {PASSWORD_STRENGTH_LABELS[strength]}
              </span>
            </div>
          }
          {...register('password')}
        />

        <div>
          <Checkbox
            aria-invalid={errors.acceptTerms ? true : undefined}
            {...register('acceptTerms')}
          >
            Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.
          </Checkbox>
          {errors.acceptTerms && (
            <p role="alert" className="error-msg">
              <span aria-hidden="true">!</span> {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="focus-ring cursor-pointer rounded-lg bg-ink py-4 text-[15px] font-semibold text-white hover:bg-ink/90 disabled:opacity-60"
        >
          {isSubmitting ? 'Konto wird erstellt …' : 'Konto erstellen'}
        </button>
      </form>
      {/* </AuthLayout> */}
    </>
  );
}
