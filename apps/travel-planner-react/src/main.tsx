import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
// import { BrowserRouter } from 'react-router';
// import { RouterProvider } from 'react-router';
// Aus `react-router/dom`: empfohlene Variante für Browser-Apps, nur sie kennt
// `ReactDOM.flushSync` (Option `flushSync` bei `navigate`)
import { RouterProvider } from 'react-router/dom';

import './app/style.css';
// import App from './app/App';
// import { MainLayout } from './app/layouts/MainLayout';
import { router } from './app/router';
import { store } from './app/store';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <StrictMode>
    <Provider store={store}>
      {/* Vor dem Routing (Phase 7) */}
      {/* <MainLayout>
        <App />
      </MainLayout> */}

      {/* Declarative Mode: Routen als <Routes>/<Route> in App.tsx */}
      {/* <BrowserRouter>
        <App />
      </BrowserRouter> */}

      {/* Data Mode: Routen aus router.tsx (createBrowserRouter) */}
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
);
