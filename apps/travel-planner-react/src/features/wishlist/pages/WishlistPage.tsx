/* Imports */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import type { Wishlist } from '@/schemas/wishlist.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { DestinationFilters } from '@/components/DestinationFilters';
import { DestinationList } from '@/components/DestinationList';
import { FormError } from '@/components/FormError';
import { selectCurrentUser } from '@/features/auth';
import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema';
import { collectTags, filterDestinations } from '@/utils/filter-destinations';

import { EditDeleteActions } from '../components/EditDeleteActions';
import { EditWishlistEntryDialog } from '../components/EditWishlistEntryDialog';
import {
  fetchWishlist,
  removeWishlistEntry,
  selectPendingRemoveIds,
  selectWishlistError,
  selectWishlistItems,
  selectWishlistRemoveError,
  selectWishlistStatus,
} from '../store/wishlist.slice';

/* Component */
export function WishlistPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const items = useAppSelector(selectWishlistItems);
  const status = useAppSelector(selectWishlistStatus);
  const error = useAppSelector(selectWishlistError);
  const removeError = useAppSelector(selectWishlistRemoveError);
  const pendingRemoveIds = useAppSelector(selectPendingRemoveIds);

  const [filter, setFilter] = useState<DestinationFilter>(DEFAULT_DESTINATION_FILTER);
  // Eintrag im Bearbeiten-Dialog; null = Dialog geschlossen
  const [editingEntry, setEditingEntry] = useState<Wishlist | null>(null);

  const visibleItems = filterDestinations(items, filter);
  const hasNoMatches = items.length > 0 && visibleItems.length === 0;

  useEffect(() => {
    if (user && status === 'idle') void dispatch(fetchWishlist(user.id));
  }, [dispatch, user, status]);

  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        {user && (
          <p className="mt-2 text-[15px] text-ink-soft">
            Hallo {user.firstName}, hier sammelst du deine Reiseziele.
          </p>
        )}
      </header>

      {items.length > 0 && (
        <DestinationFilters
          filter={filter}
          onFilterChange={setFilter}
          availableTags={collectTags(items)}
        />
      )}

      <div className="mb-6 empty:hidden">
        <FormError message={removeError} />
      </div>

      {visibleItems.length > 0 && <h2 className="sr-only">Gemerkte Reiseziele</h2>}
      <DestinationList
        destinations={visibleItems}
        isLoading={status === 'idle' || status === 'loading'}
        error={error}
        onRetry={() => user && void dispatch(fetchWishlist(user.id))}
        renderActions={(entry) => (
          <EditDeleteActions
            title={entry.title}
            onEdit={() => setEditingEntry(entry)}
            deleting={pendingRemoveIds.includes(entry.id)}
            onDelete={() => void dispatch(removeWishlistEntry(entry.id))}
          />
        )}
        errorTitle="Wishlist konnte nicht geladen werden"
        emptyTitle={hasNoMatches ? 'Keine passenden Einträge' : 'Deine Wishlist ist noch leer'}
        emptyDescription={
          hasNoMatches
            ? 'Passe die Suche oder die Filter an, um mehr Einträge zu sehen.'
            : 'Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln.'
        }
        emptyAction={
          hasNoMatches ? (
            <button
              type="button"
              onClick={() => setFilter(DEFAULT_DESTINATION_FILTER)}
              className="btn-ghost cursor-pointer"
            >
              Filter zurücksetzen
            </button>
          ) : (
            <Link to="/destinations" className="btn-primary inline-block">
              Ziele entdecken
            </Link>
          )
        }
      />

      <EditWishlistEntryDialog entry={editingEntry} onClose={() => setEditingEntry(null)} />
    </section>
  );
}
