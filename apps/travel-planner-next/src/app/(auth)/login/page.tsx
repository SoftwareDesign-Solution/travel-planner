/**
 * LoginPage – Anmeldung unter `/login`.
 *
 * @remarks
 * Server Component mit Überschrift und dem Formular {@link LoginForm}
 * (Client-Komponente mit Server Action). Das Umleitungsziel kommt als
 * `?redirect=` vom Proxy bzw. von `verifySession`; beim Wechsel zur Registrierung wird es
 * mitgenommen (React: `state.from` im Link). Wer schon angemeldet ist, landet
 * direkt beim Ziel.
 *
 * @workshop next
 * @exercise next/14.2 Login und Registrierung implementieren\Anmeldung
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

import { LoginForm } from './_components/LoginForm';

/* Metadata */
export const metadata: Metadata = {
  title: 'Anmelden',
};

/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
/* Props */
interface LoginPageProps {
  /** Suchparameter; `redirect` ist das Ziel nach dem Login. */
  searchParams: Promise<{ redirect?: string | string[] }>;
}

/** @solution-end */
/** @exercise-end */
/* Component */
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
export default function LoginPage({ searchParams }: LoginPageProps) {
  /* Render */
  return (
    <Suspense>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

/** Braucht Adresse und Session, deshalb getrennt von der Seite in einer Suspense-Grenze. */
async function LoginContent({ searchParams }: LoginPageProps) {
  /* Daten */
  const { redirect: redirectParam } = await searchParams;
  const redirectTo = typeof redirectParam === 'string' ? redirectParam : undefined;
  // Schon angemeldet: Formular überspringen
  if (await getCurrentUser()) redirect(getRedirectTarget(redirectTo));
  /** @solution-end */
  /** @exercise-starter
export default function LoginPage() {
  // Render
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}

// Braucht die Session, deshalb getrennt von der Seite in einer Suspense-Grenze
async function LoginContent() {
  // Schon angemeldet: Formular überspringen
  if (await getCurrentUser()) redirect('/destinations');
*/
  /** @exercise-end */
  /** @solution-end */
  /** @exercise-starter
export default function LoginPage() {
*/
  /** @exercise-end */

  /* Render */
  return (
    <>
      <div>
        <h1 className="font-display text-[44px] leading-none">Willkommen zurück</h1>
        <p className="mt-3 text-[15px] text-ink-soft">
          Noch kein Konto?{' '}
          <Link
            /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
            /** @solution-start */
            // Umleitungsziel beim Wechsel zur Registrierung behalten
            href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'}
            /** @solution-end */
            /** @exercise-starter
            href="/register"
            */
            /** @exercise-end */
            className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
          >
            Jetzt registrieren
          </Link>
        </p>
      </div>

      {/* @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */}
      {/* @solution-start */}
      <LoginForm redirectTo={redirectTo} />
      {/* @solution-end */}
      {/* @exercise-starter
      <LoginForm />
      */}
      {/* @exercise-end */}
    </>
  );
}
