/**
 * Auth-Screens – Foto, Farbe und Claim der linken Spalte je Auth-Seite.
 *
 * @remarks
 * Das Layout der Route Group `(auth)` kennt die Seite nur über die URL.
 * Deshalb steht die Gestaltung der linken Spalte hier je Pfad und nicht in den
 * Seiten selbst; {@link AuthHeroPanel} wählt sie über `usePathname` aus.
 * Unverändert aus der React-App übernommen.
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

/* Interfaces / Types */

/** Foto für die linke Spalte, z. B. ein Reiseziel aus dem Katalog. */
export interface AuthHero {
  imageUrl: string;
  title: string;
  country: string;
}

/** Gestaltung der linken Spalte. */
export interface AuthScreen {
  /** Foto links mit Bildnachweis „Titel, Land“. */
  hero: AuthHero;
  /** Hintergrundfarbe, solange das Foto lädt oder fehlt. */
  tone: 'teal' | 'coral';
  /** Großer Satz über dem Bildnachweis. */
  claim: string;
  /** Optionaler Zusatz unter dem Claim. */
  subline?: string;
}

/* Constants */

/** Linke Spalte für `/login`; gilt auch als Rückfall für unbekannte Pfade. */
export const LOGIN_SCREEN: AuthScreen = {
  hero: {
    imageUrl:
      'https://images.unsplash.com/photo-1520769669658-f07657f5a307?auto=format&fit=crop&w=1600&q=85',
    title: 'Norwegische Fjorde',
    country: 'Norwegen',
  },
  tone: 'teal',
  claim: 'Sammle Orte, bevor du Tickets buchst.',
};

/** Linke Spalte für `/register`. */
export const REGISTER_SCREEN: AuthScreen = {
  hero: {
    imageUrl:
      'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1600&q=85',
    title: 'Amalfiküste',
    country: 'Italien',
  },
  tone: 'coral',
  claim: 'Drei Felder, dann planst du.',
  subline: 'Kostenlos für Schulungszwecke. Keine Kreditkarte.',
};

/** Zuordnung Pfad → Gestaltung. */
export const AUTH_SCREENS: Record<string, AuthScreen> = {
  '/login': LOGIN_SCREEN,
  '/register': REGISTER_SCREEN,
};
