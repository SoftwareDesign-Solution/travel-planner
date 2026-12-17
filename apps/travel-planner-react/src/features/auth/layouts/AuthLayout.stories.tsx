/**
 * AuthLayout-Stories – zweispaltige Layout-Route für Login und Registrierung.
 *
 * @workshop storybook-react
 * @chapter storybook-react args/parameter
 */

/* Imports */
import { Route, Routes } from 'react-router';

import preview from '../../../../.storybook/preview';
import { AuthLayout } from './AuthLayout';

/** Rendert das Layout als Layout-Route; den Pfad gibt `parameters.route` vor. */
function renderWithHeading(heading: string) {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route
          path="*"
          element={<h1 className="font-display text-[44px] leading-none">{heading}</h1>}
        />
      </Route>
    </Routes>
  );
}

const meta = preview.meta({
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
});

/** @summary Login (Teal, Norwegische Fjorde). */
export const Login = meta.story({
  parameters: { route: '/login' },
  render: () => renderWithHeading('Willkommen zurück'),
});

/** @summary Registrierung (Koralle, Amalfiküste) mit Zusatzzeile. */
export const Register = meta.story({
  parameters: { route: '/register' },
  render: () => renderWithHeading('Konto erstellen'),
});
