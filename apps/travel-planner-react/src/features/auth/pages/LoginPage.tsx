/**
 * LoginPage – Anmeldung mit E-Mail und Passwort unter `/login`.
 *
 * @remarks
 * Formular mit react-hook-form und `loginSchema` (Zod). Fehler vom Server
 * erscheinen als {@link FormError} über den Feldern. Basics: direkter Aufruf
 * des Auth-Service mit lokalem Fehlerzustand (auskommentiert). Advanced: Login
 * über den Redux-Thunk `loginUser`, der die Sitzung auch speichert.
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
import { type LoginFormValues, loginSchema, type LoginValues } from '@/schemas/auth.schema';

// import { login } from '../services/auth.service';
import type { RedirectState } from '../components/ProtectedRoutes';

import { clearAuthError, loginUser, selectAuthError } from '../store/auth.slice';

/* Constants */

// Foto und Claim stehen jetzt in layouts/auth-screens.ts (AuthLayout als Layout-Route)
// /** Foto für die linke Spalte (Reiseziel aus den Demodaten). */
// const HERO: AuthHero = {
//   imageUrl:
//     'https://images.unsplash.com/photo-1520769669658-f07657f5a307?auto=format&fit=crop&w=1600&q=85',
//   title: 'Norwegische Fjorde',
//   country: 'Norwegen',
// };

const DEFAULT_VALUES: LoginFormValues = { email: '', password: '', remember: false };

/* Component */
export function LoginPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const formError = useAppSelector(selectAuthError);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues, unknown, LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: DEFAULT_VALUES,
  });

  // /* State */
  // const [formError, setFormError] = useState<string | null>(null);

  /* Derived Values */
  // Ziel nach erfolgreicher Anmeldung: ursprüngliche Seite oder Katalog
  const redirectTo = (location.state as RedirectState | null)?.from ?? '/destinations';

  /* Functions / Event Handlers */
  // async function onSubmit(values: LoginValues) {
  //   setFormError(null);
  //   try {
  //     // Basics: Service direkt aufrufen; die Sitzung wird nicht gespeichert
  //     await login(values);
  //     await navigate('/destinations');
  //   } catch (error) {
  //     setFormError(error instanceof Error ? error.message : String(error));
  //   }
  // }

  async function onSubmit(values: LoginValues) {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      // await navigate('/destinations');
      // Zurück zur Seite, von der ProtectedRoutes umgeleitet hat
      await navigate(redirectTo, { replace: true });
    }
  }

  /* Effects */
  useEffect(() => {
    // Alte Fehlermeldung (z. B. von der Registrierung) nicht mitnehmen
    dispatch(clearAuthError());
  }, [dispatch]);

  /* Render */
  return (
    <>
      {/* <AuthLayout hero={HERO} tone="teal" claim="Sammle Orte, bevor du Tickets buchst."> */}
      <div>
        <h1 className="font-display text-[44px] leading-none">Willkommen zurück</h1>
        <p className="mt-3 text-[15px] text-ink-soft">
          Noch kein Konto?{' '}
          <Link
            to="/register"
            // Umleitungsziel von ProtectedRoutes beim Wechsel zwischen Login und Registrierung behalten
            state={location.state}
            className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
          >
            Jetzt registrieren
          </Link>
        </p>
      </div>

      <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormError message={formError} />

        <InputField
          label="E-Mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          label="Passwort"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Checkbox {...register('remember')}>Angemeldet bleiben</Checkbox>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary cursor-pointer py-4 text-[15px] disabled:opacity-60"
        >
          {isSubmitting ? 'Wird angemeldet …' : 'Anmelden'}
        </button>
      </form>
      {/* </AuthLayout> */}
    </>
  );
}
