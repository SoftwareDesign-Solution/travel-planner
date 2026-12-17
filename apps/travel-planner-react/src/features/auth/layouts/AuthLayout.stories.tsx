/**
 * AuthLayout-Stories – zweispaltige Layout-Route für Login und Registrierung.
 *
 * @workshop storybook-react
 * @chapter storybook-react args/parameter
 */

/* Imports */
import { MemoryRouter, Route, Routes } from 'react-router';

import preview from '../../../../.storybook/preview';
import { AuthLayout } from './AuthLayout';

/** Rendert das Layout als Layout-Route für den angegebenen Pfad. */
function renderAt(path: string, heading: string) {
  return (
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route
            path={path}
            element={<h1 className="font-display text-[44px] leading-none">{heading}</h1>}
          />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

const meta = preview.meta({
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
});

/** @summary Login (Teal, Norwegische Fjorde). */
export const Login = meta.story({
  render: () => renderAt('/login', 'Willkommen zurück'),
});

/** @summary Registrierung (Koralle, Amalfiküste) mit Zusatzzeile. */
export const Register = meta.story({
  render: () => renderAt('/register', 'Konto erstellen'),
});
