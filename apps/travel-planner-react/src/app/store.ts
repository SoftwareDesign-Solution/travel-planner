/**
 * Store – zentraler Redux-Store der Anwendung mit typisierten Hooks.
 *
 * @remarks
 * Neue Slices werden unter `reducer` eingetragen. In Komponenten immer
 * `useAppDispatch` und `useAppSelector` statt der untypisierten Hooks verwenden.
 *
 * @workshop react-advanced
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

// Bis Phase 7 direkt aus dem Slice importiert: Die index.ts exportierte damals auch
// die Seiten, die den Store nutzen – das ergab einen Import-Kreis („Cannot access
// 'destinationsReducer' before initialization“). Seit die Seiten per `lazy` über die
// Routen geladen werden, geht der Import wieder über die Barrel-Datei.
// import destinationsReducer from '@/features/destinations/store/destinations.slice';
import { authReducer } from '@/features/auth';
import { destinationsReducer } from '@/features/destinations';

/* Store */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    destinations: destinationsReducer,
  },
});

/* Interfaces / Types */
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/* Hooks */

/** Typisierter `useDispatch`. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** Typisierter `useSelector`. */
export const useAppSelector = useSelector.withTypes<RootState>();
