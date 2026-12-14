/**
 * useWishlistAction – liefert die Props für „Zur Wishlist“ zu einem Reiseziel.
 *
 * @remarks
 * Bündelt, was Katalog und Detailseite gleich brauchen: eigene Wishlist laden,
 * Status je Reiseziel (gemerkt, wird gespeichert, noch unklar) und den Klick –
 * angemeldet wird gemerkt, Gäste gehen mit `state.from` zum Login.
 *
 * @workshop react-advanced
 */

/* Imports */
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import type { Destination } from '@/schemas/destination.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { type RedirectState, selectCurrentUser, selectIsAuthenticated } from '@/features/auth';

import type { AddToWishlistActionProps } from '../components/AddToWishlistAction';

import {
  addDestinationToWishlist,
  fetchWishlist,
  selectPendingDestinationIds,
  selectWishlistItems,
  selectWishlistStatus,
} from '../store/wishlist.slice';

/* Functions */

/**
 * Hook für die Aktion „Zur Wishlist“.
 *
 * @returns `isAuthenticated` und `getActionProps(destination)` für `AddToWishlistAction`
 */
export function useWishlistAction() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectCurrentUser);
  const items = useAppSelector(selectWishlistItems);
  const status = useAppSelector(selectWishlistStatus);
  const pendingIds = useAppSelector(selectPendingDestinationIds);

  useEffect(() => {
    // Eigene Wishlist laden, damit „In deiner Wishlist“ angezeigt werden kann
    if (user && status === 'idle') {
      void dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, user, status]);

  function getActionProps(destination: Destination): AddToWishlistActionProps {
    if (!isAuthenticated || !user) {
      return {
        title: destination.title,
        added: false,
        onAdd: () => {
          const state: RedirectState = { from: `${location.pathname}${location.search}` };
          void navigate('/login', { state });
        },
      };
    }

    return {
      title: destination.title,
      added: items.some((entry) => entry.destinationId === destination.id),
      pending: pendingIds.includes(destination.id),
      // Erst klickbar, wenn feststeht, ob das Ziel schon gemerkt ist
      disabled: status === 'idle' || status === 'loading',
      onAdd: () => void dispatch(addDestinationToWishlist({ destination, userId: user.id })),
    };
  }

  return { isAuthenticated, getActionProps };
}
