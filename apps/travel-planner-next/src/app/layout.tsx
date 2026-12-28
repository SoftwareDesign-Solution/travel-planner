/**
 * RootLayout – äußerer Rahmen aller Seiten: `<html>`, `<body>` und globale Styles.
 *
 * @remarks
 * Gilt für beide Route Groups `(auth)` und `(main)`. `metadata` setzt den
 * Seitentitel; Unterseiten ergänzen ihn über `title.template`
 * (z. B. „Lissabon · Travel Planner“).
 */

/* Imports */
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { IBM_Plex_Mono, Instrument_Serif, Public_Sans } from 'next/font/google';

import './global.css';

/* Fonts */

// Beim Build heruntergeladen und von der eigenen Domain ausgeliefert, ohne Anfrage an Google.
// `variable` stellt die Schrift als CSS-Variable bereit; global.css setzt damit font-sans & Co.
// Vorher: nur als Name in global.css, sichtbar nur bei lokal installierter Schrift
const publicSans = Public_Sans({ subsets: ['latin'], variable: '--font-public-sans' });
const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-instrument-serif',
});
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
});

/* Metadata */
export const metadata: Metadata = {
  title: {
    default: 'Travel Planner',
    template: '%s · Travel Planner',
  },
  description: 'Reiseziele entdecken und auf der eigenen Wishlist sammeln.',
  // Basis für relative URLs, z. B. in openGraph; ohne SITE_URL setzt Next.js sie selbst
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  // Gilt für Seiten ohne eigenes openGraph; ein openGraph der Seite ersetzt es vollständig
  openGraph: {
    siteName: 'Travel Planner',
    locale: 'de_DE',
    type: 'website',
  },
};

/* Component */
export default function RootLayout({ children }: { children: ReactNode }) {
  /* Render */
  return (
    <html
      lang="de"
      className={`${publicSans.variable} ${instrumentSerif.variable} ${plexMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
