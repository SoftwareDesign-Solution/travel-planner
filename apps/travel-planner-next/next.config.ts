import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  /** @exercise-begin next/29.1 Docker-Image für den Travel Planner erstellen\Eigenständige Ausgabe aktivieren */
  /** @solution-start */
  // Eigenständige Ausgabe für das Docker-Image
  output: 'standalone',
  /** @solution-end */
  /** @exercise-end */

  /** @workshop-begin reference */
  typescript: {
    // Eigene tsconfig für den Build: tsconfig.json verweist für den Editor auf
    // tsconfig.spec.json, damit würde die Typprüfung von `next build` scheitern
    tsconfigPath: 'tsconfig.build.json',
  },
  /** @workshop-end */

  /** @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */
  /** @solution-start */
  images: {
    // next/image lädt externe Bilder nur von freigegebenen Hosts (Schutz davor, dass
    // beliebige Adressen über den Bild-Optimierer der App geladen werden)
    remotePatterns: [
      // Kartenbilder der Reiseziele
      { protocol: 'https', hostname: 'images.unsplash.com' },
      // Highlights auf der Detailseite
      { protocol: 'https', hostname: 'loremflickr.com' },
    ],
  },
  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin next/12.1 Wishlist nach Änderungen aktualisieren\Cache Components aktivieren */
  /** @solution-start */

  // Zwischenspeichern mit 'use cache'; Seiten bestehen aus einem festen und einem dynamischen Teil
  cacheComponents: true,
  partialPrefetching: true,
  /** @solution-end */
  /** @exercise-end */
};

export default nextConfig;
