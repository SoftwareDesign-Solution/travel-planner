//@ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  // See: https://nextjs.org/docs/app/api-reference/config/next-config-js

  typescript: {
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
      // Highlights auf der Detailseite (Phase 7)
      { protocol: 'https', hostname: 'loremflickr.com' },
    ],
  },
};

module.exports = nextConfig;
