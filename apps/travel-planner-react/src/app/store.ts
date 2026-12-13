/**
 * Store – zentraler Redux-Store der Anwendung mit typisierten Hooks.
 *
 * @remarks
 * Der Store kennt die Features nicht: `rootReducer` ist ein leeres `combineSlices()`,
 * in das sich jeder Slice beim ersten Import selbst per `.injectInto(rootReducer)`
 * einhängt (Abhängigkeit Feature → Store statt Store → Feature, kein Import-Kreis).
 * Für die Typen erweitert jeder Slice das Interface {@link LazyLoadedSlices}.
 * In Komponenten immer `useAppDispatch` und `useAppSelector` verwenden.
 *
 * @workshop react-advanced
 */

/* Imports */
import { combineSlices, configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

// Bis Phase 7 direkt aus dem Slice importiert: Die index.ts exportierte damals auch
// die Seiten, die den Store nutzen – das ergab einen Import-Kreis („Cannot access
// 'destinationsReducer' before initialization“). Seit die Seiten per `lazy` über die
// Routen geladen werden, geht der Import wieder über die Barrel-Datei.
// import destinationsReducer from '@/features/destinations/store/destinations.slice';
// Ab Phase 8: Slices registrieren sich selbst (combineSlices/inject)
// import { authReducer } from '@/features/auth';
// import { destinationsReducer } from '@/features/destinations';

/* Store */
/**
 * Wird von den Slices per Module Augmentation erweitert, z. B.
 * `interface LazyLoadedSlices extends WithSlice<typeof authSlice> {}`.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
export interface LazyLoadedSlices {}

/** Leerer Wurzel-Reducer; Slices hängen sich per `.injectInto(rootReducer)` ein. */
export const rootReducer = combineSlices().withLazyLoadedSlices<LazyLoadedSlices>();

// export const store = configureStore({
//   reducer: {
//     auth: authReducer,
//     destinations: destinationsReducer,
//   },
// });
export const store = configureStore({
  reducer: rootReducer,
});

/* Interfaces / Types */
// export type RootState = ReturnType<typeof store.getState>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

/* Hooks */

/** Typisierter `useDispatch`. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** Typisierter `useSelector`. */
export const useAppSelector = useSelector.withTypes<RootState>();
