import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */

  typescript: {
    ignoreBuildErrors: true,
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

export default nextConfig;
