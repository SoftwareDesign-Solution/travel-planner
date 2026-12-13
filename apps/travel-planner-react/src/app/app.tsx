/**
 * App – Routen im Declarative Mode von React Router (`<Routes>`/`<Route>`).
 *
 * @remarks
 * Alternative zum Data Mode in `router.tsx`. Aktiv ist der Data Mode
 * (`RouterProvider` in `main.tsx`); für den Declarative Mode in `main.tsx`
 * `<BrowserRouter><App /></BrowserRouter>` rendern. Vor dem Routing (Phase 7)
 * zeigte die App direkt die Katalogseite (auskommentiert).
 */

/* Imports */
// Die Styles lädt jetzt main.tsx, damit sie in beiden Router-Varianten greifen
// import './style.css';
import { Navigate, Route, Routes } from 'react-router';

// import { DestinationsPage } from '@/features/destinations/pages/DestinationsPage';
import { DestinationDetailPage, DestinationsPage } from '@/features/destinations';

import { MainLayout } from './layouts/MainLayout';
import { NotFoundPage } from './pages/NotFoundPage';

/* Component */
export function App() {
  /* Render */
  // return <DestinationsPage />;
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Navigate to="/destinations" replace />} />
        <Route path="destinations" element={<DestinationsPage />} />
        <Route path="destinations/:slug" element={<DestinationDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
