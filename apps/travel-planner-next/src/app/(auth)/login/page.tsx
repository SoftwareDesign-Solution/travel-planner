/**
 * LoginPage – Anmeldung unter `/login`.
 *
 * @remarks
 * Server Component mit Überschrift und dem Formular {@link LoginForm}
 * (Client-Komponente mit Server Action). Das Umleitungsziel kommt als
 * `?redirect=` vom Proxy bzw. von `verifySession`; beim Wechsel zur Registrierung wird es
 * mitgenommen (React: `state.from` im Link). Wer schon angemeldet ist, landet
 * direkt beim Ziel.
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getRedirectTarget } from '@/lib/redirect';
import { getCurrentUser } from '@/lib/session';

import { LoginForm } from './_components/LoginForm';

/* Metadata */
export const metadata: Metadata = {
  title: 'Anmelden',
};

/* Props */
interface LoginPageProps {
  /** Suchparameter; `redirect` ist das Ziel nach dem Login. */
  searchParams: Promise<{ redirect?: string | string[] }>;
}

/* Component */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  /* Daten */
  const { redirect: redirectParam } = await searchParams;
  const redirectTo = typeof redirectParam === 'string' ? redirectParam : undefined;

  // Schon angemeldet: Formular überspringen
  if (await getCurrentUser()) redirect(getRedirectTarget(redirectTo));

  /* Render */
  return (
    <>
      <div>
        <h1 className="font-display text-[44px] leading-none">Willkommen zurück</h1>
        <p className="mt-3 text-[15px] text-ink-soft">
          Noch kein Konto?{' '}
          <Link
            // Umleitungsziel beim Wechsel zur Registrierung behalten
            href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'}
            className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
          >
            Jetzt registrieren
          </Link>
        </p>
      </div>

      <LoginForm redirectTo={redirectTo} />
    </>
  );
}
