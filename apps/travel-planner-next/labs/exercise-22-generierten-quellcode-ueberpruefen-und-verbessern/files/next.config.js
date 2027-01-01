//@ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  // See: https://nextjs.org/docs/app/api-reference/config/next-config-js

  typescript: {
    ignoreBuildErrors: true,
    // Eigene tsconfig für den Build: tsconfig.json verweist für den Editor auf
    // tsconfig.spec.json, damit würde die Typprüfung von `next build` scheitern
    tsconfigPath: 'tsconfig.build.json',
  },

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

  // Zwischenspeichern mit 'use cache'; Seiten bestehen aus einem festen und einem dynamischen Teil
  cacheComponents: true,
  partialPrefetching: true,
};

module.exports = nextConfig;
