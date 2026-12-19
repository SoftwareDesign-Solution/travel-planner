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

import './global.css';

/* Metadata */
export const metadata: Metadata = {
  title: {
    default: 'Travel Planner',
    template: '%s · Travel Planner',
  },
  description: 'Reiseziele entdecken und auf der eigenen Wishlist sammeln.',
};

/* Component */
export default function RootLayout({ children }: { children: ReactNode }) {
  /* Render */
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
