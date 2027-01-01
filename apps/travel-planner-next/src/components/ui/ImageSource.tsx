/**
 * ImageSource – Bildnachweis „Bild: Wikimedia Commons“.
 *
 * @remarks
 * Der Link führt zur Seite des Bildes mit Urheber und Lizenz. Bei Bildern aus anderen
 * Quellen zeigt die Komponente nichts an. Farbe und Größe bestimmt die Umgebung.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { getCommonsPageUrl } from '@/utils/wikimedia';

/* Props */
export interface ImageSourceProps {
  /** Bild-URL, auch leer. */
  imageUrl: string;
  className?: string;
}

/* Component */
export function ImageSource({ imageUrl, className = '' }: ImageSourceProps) {
  /* Derived Values */
  const pageUrl = getCommonsPageUrl(imageUrl);

  /* Render */
  if (!pageUrl) return null;

  return (
    <p className={className}>
      Bild:{' '}
      <a
        href={pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="Urheber und Lizenz ansehen"
        className="focus-ring rounded underline underline-offset-2"
      >
        Wikimedia Commons
      </a>
    </p>
  );
}
