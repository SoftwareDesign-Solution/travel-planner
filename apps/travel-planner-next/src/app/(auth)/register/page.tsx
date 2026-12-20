/**
 * RegisterPage – Registrierung unter `/register`.
 *
 * @remarks
 * Server Component mit Überschrift und dem Formular {@link RegisterForm}
 * (Client-Komponente mit Server Action). Nach der Registrierung ist der
 * Benutzer direkt angemeldet. Das Umleitungsziel `?redirect=` wird beim
 * Wechsel zum Login mitgenommen; wer schon angemeldet ist, landet direkt beim Ziel.
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getRedirectTarget } from '@/lib/redirect';
import { getCurrentUser } from '@/lib/session';

import { RegisterForm } from './_components/RegisterForm';

/* Metadata */
export const metadata: Metadata = {
  title: 'Konto erstellen',
};

/* Props */
interface RegisterPageProps {
  /** Suchparameter; `redirect` ist das Ziel nach der Registrierung. */
  searchParams: Promise<{ redirect?: string | string[] }>;
}

/* Component */
export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  /* Daten */
  const { redirect: redirectParam } = await searchParams;
  const redirectTo = typeof redirectParam === 'string' ? redirectParam : undefined;

  // Schon angemeldet: Formular überspringen
  if (await getCurrentUser()) redirect(getRedirectTarget(redirectTo));

  /* Render */
  return (
    <>
      <div>
        <h1 className="font-display text-[44px] leading-none">Konto erstellen</h1>
        <p className="mt-3 text-[15px] text-ink-soft">
          Schon dabei?{' '}
          <Link
            // Umleitungsziel beim Wechsel zum Login behalten
            href={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login'}
            className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
          >
            Zum Login
          </Link>
        </p>
      </div>

      <RegisterForm redirectTo={redirectTo} />
    </>
  );
}
