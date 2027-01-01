/**
 * RegisterPage – Registrierung unter `/register`.
 *
 * @remarks
 * Server Component mit Überschrift und dem Formular {@link RegisterForm}
 * (Client-Komponente mit Server Action). Nach der Registrierung ist der
 * Benutzer direkt angemeldet. Das Umleitungsziel `?redirect=` wird beim
 * Wechsel zum Login mitgenommen; wer schon angemeldet ist, landet direkt beim Ziel.
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
/** @solution-end */
/** @exercise-end */

/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
import { getRedirectTarget } from '@/lib/redirect';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
import { getCurrentUser } from '@/lib/session';
/** @solution-end */
/** @exercise-end */

import { RegisterForm } from './_components/RegisterForm';

/* Metadata */
export const metadata: Metadata = {
  title: 'Konto erstellen',
};

/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
/* Props */
interface RegisterPageProps {
  /** Suchparameter; `redirect` ist das Ziel nach der Registrierung. */
  searchParams: Promise<{ redirect?: string | string[] }>;
}

/** @solution-end */
/** @exercise-end */
/* Component */
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
export default function RegisterPage({ searchParams }: RegisterPageProps) {
  /* Render */
  return (
    <Suspense>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}

/** Braucht Adresse und Session, deshalb getrennt von der Seite in einer Suspense-Grenze. */
async function RegisterContent({ searchParams }: RegisterPageProps) {
  /* Daten */
  const { redirect: redirectParam } = await searchParams;
  const redirectTo = typeof redirectParam === 'string' ? redirectParam : undefined;
  // Schon angemeldet: Formular überspringen
  if (await getCurrentUser()) redirect(getRedirectTarget(redirectTo));
  /** @solution-end */
  /** @exercise-starter
export default function RegisterPage() {
  // Render
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  );
}

// Braucht die Session, deshalb getrennt von der Seite in einer Suspense-Grenze
async function RegisterContent() {
  // Schon angemeldet: Formular überspringen
  if (await getCurrentUser()) redirect('/destinations');
*/
  /** @exercise-end */
  /** @solution-end */
  /** @exercise-starter
export default function RegisterPage() {
*/
  /** @exercise-end */

  /* Render */
  return (
    <>
      <div>
        <h1 className="font-display text-[44px] leading-none">Konto erstellen</h1>
        <p className="mt-3 text-[15px] text-ink-soft">
          Schon dabei?{' '}
          <Link
            /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
            /** @solution-start */
            // Umleitungsziel beim Wechsel zum Login behalten
            href={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login'}
            /** @solution-end */
            /** @exercise-starter
            href="/login"
            */
            /** @exercise-end */
            className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
          >
            Zum Login
          </Link>
        </p>
      </div>

      {/* @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */}
      {/* @solution-start */}
      <RegisterForm redirectTo={redirectTo} />
      {/* @solution-end */}
      {/* @exercise-starter
      <RegisterForm />
      */}
      {/* @exercise-end */}
    </>
  );
}
