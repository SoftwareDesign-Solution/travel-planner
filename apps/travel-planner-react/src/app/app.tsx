/**
 * App – Wurzelkomponente der Anwendung.
 *
 * @remarks
 * Zeigt bis zum Routing (Phase 7) direkt die Katalogseite.
 */

/* Imports */
import './style.css';

// import { DestinationsPage } from '@/features/destinations/pages/DestinationsPage';
import { DestinationsPage } from '@/features/destinations';

/* Component */
export function App() {
  /* Render */
  return <DestinationsPage />;
}

export default App;
