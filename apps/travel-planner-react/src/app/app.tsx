/**
 * App – Routen im Declarative Mode von React Router (`<Routes>`/`<Route>`).
 *
 * @remarks
 * Alternative zum Data Mode in `router.tsx`. Aktiv ist der Data Mode
 * (`RouterProvider` in `main.tsx`); für den Declarative Mode in `main.tsx`
 * `<BrowserRouter><App /></BrowserRouter>` rendern. Vor dem Routing (Phase 7)
 * zeigte die App direkt die Katalogseite (auskommentiert). Die Seiten werden hier
 * mit `React.lazy` nachgeladen, nicht über die Barrel-Datei. Die `<Suspense>`-Grenze
 * dafür sitzt im `MainLayout` um das `<Outlet />`, damit der Header stehen bleibt.
 */

/* Imports */
// Die Styles lädt jetzt main.tsx, damit sie in beiden Router-Varianten greifen
// import './style.css';
// import { lazy, Suspense } from 'react';
import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router';

// import { DestinationsPage } from '@/features/destinations/pages/DestinationsPage';
// import { DestinationDetailPage, DestinationsPage } from '@/features/destinations';
// import { LoadingState } from '@/components/LoadingState';
import { ProtectedRoutes } from '@/features/auth/components/ProtectedRoutes';
import { AuthLayout } from '@/features/auth/layouts/AuthLayout';
import { LogoutPage } from '@/features/auth/pages/LogoutPage';

import { MainLayout } from './layouts/MainLayout';
import { NotFoundPage } from './pages/NotFoundPage';

/* Constants */

// Lazy Loading im Declarative Mode: Seiten erst beim Aufruf laden
const DestinationsPage = lazy(() =>
  import('@/features/destinations/pages/DestinationsPage').then((module) => ({
    default: module.DestinationsPage,
  })),
);
const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);
const RegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then((module) => ({
    default: module.RegisterPage,
  })),
);
const WishlistPage = lazy(() =>
  import('@/features/wishlist/pages/WishlistPage').then((module) => ({
    default: module.WishlistPage,
  })),
);
const DestinationDetailPage = lazy(() =>
  import('@/features/destinations/pages/DestinationDetailPage').then((module) => ({
    default: module.DestinationDetailPage,
  })),
);

/* Component */
export function App() {
  /* Render */
  // return <DestinationsPage />;
  return (
    // <Suspense fallback={<LoadingState message="Seite wird geladen …" />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/destinations" replace />} />
          <Route path="destinations" element={<DestinationsPage />} />
          <Route path="destinations/:slug" element={<DestinationDetailPage />} />
          {/* Geschützt: ohne Anmeldung Umleitung zum Login */}
          <Route element={<ProtectedRoutes />}>
            <Route path="wishlist" element={<WishlistPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        {/* Ohne Header: Login und Registrierung im AuthLayout */}
        {/* <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} /> */}
        <Route element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
        {/* Abmelden als Route: außerhalb von ProtectedRoutes, ohne Layout. Direkt
            importiert statt per lazy, weil hier keine <Suspense>-Grenze greift. */}
        <Route path="logout" element={<LogoutPage />} />
      </Routes>
    // </Suspense>
  );
}

export default App;
