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

// Direkt aus dem Slice importieren, nicht über `@/features/destinations`:
// Die index.ts exportiert auch die Seite, die den Store nutzt – das ergäbe einen
// Import-Kreis („Cannot access 'destinationsReducer' before initialization“).
import destinationsReducer from '@/features/destinations/store/destinations.slice';

/* Store */
export const store = configureStore({
  reducer: {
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
