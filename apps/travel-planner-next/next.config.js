//@ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  // See: https://nextjs.org/docs/app/api-reference/config/next-config-js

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
