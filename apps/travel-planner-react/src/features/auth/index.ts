/**
 * Auth-Feature – öffentlicher Einstieg in den Feature-Ordner.
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei (`@/features/auth`).
 * Seiten werden nicht exportiert, sondern über `authRoutes` per `lazy` geladen.
 * Im Basics-Export entfällt die Datei; dort wird direkt aus den einzelnen Dateien importiert.
 *
 * @workshop react-advanced
 */

/* Components */
export { ProtectedRoutes, type RedirectState } from './components/ProtectedRoutes';
export { UserMenu } from './components/UserMenu';

/* Routes */
export { authRoutes } from './routes';

/* Services */
export { login, register } from './services/auth.service';

/* Store */
export {
  default as authReducer,
  type AuthState,
  type AuthStatus,
  clearAuthError,
  // loggedOut,
  loginUser,
  logoutUser,
  registerUser,
  selectAuthError,
  selectAuthStatus,
  selectCurrentUser,
  selectIsAuthenticated,
  selectSession,
} from './store/auth.slice';
