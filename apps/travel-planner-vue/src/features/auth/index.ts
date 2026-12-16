/**
 * Auth-Feature – öffentlicher Einstieg in den Feature-Ordner.
 *
 * @remarks
 * Code außerhalb des Features importiert nur über diese Datei (`@/features/auth`).
 * Seiten werden nicht exportiert, sondern über `authRoutes` per `() => import()`
 * geladen. Im Basics-Export entfällt die Datei; dort wird direkt aus den
 * einzelnen Dateien importiert.
 *
 * @workshop vue-advanced
 */

/* Components */
export { default as UserMenu } from './components/UserMenu.vue';

/* Guards */
export { authGuard, getRedirectTarget } from './guards/auth.guard';

/* Mutations */
export { useLoginMutation, useRegisterMutation } from './mutations/auth.mutations';

/* Routes */
export { authRoutes } from './routes';

/* Services */
export { login, register } from './services/auth.service';

/* Store */
export { type AuthStatus, useAuthStore } from './store/auth.store';
