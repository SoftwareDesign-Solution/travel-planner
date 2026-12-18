<script setup lang="ts">
/**
 * UserMenu – Avatar mit Aufklappmenü für angemeldete Benutzer (Name, Wishlist, Abmelden).
 *
 * @remarks
 * Disclosure-Muster: Der Avatar-Button steuert über `aria-expanded` eine Liste
 * mit Links. Schließt bei Escape (Fokus zurück auf den Button), bei Klick
 * außerhalb und nach Auswahl eines Eintrags. „Abmelden“ verlässt zuerst die
 * aktuelle Seite und löscht danach die Sitzung im Auth-Store (Advanced). Basics
 * ohne Store: Sitzung im Browser löschen und den Katalog neu laden (auskommentiert).
 */

/* Imports */
import { computed, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';

import type { PublicUser } from '@/schemas/user.schema';

// Basics: Sitzung direkt im Browser löschen
// import { clearSession } from '@/utils/auth-storage';

import { useAuthStore } from '../store/auth.store';

/* Props */
const props = defineProps<{
  /** Angemeldeter Benutzer. */
  user: PublicUser;
}>();

/* Composables */
const router = useRouter();
const authStore = useAuthStore();
const menuId = useId();
const container = useTemplateRef<HTMLDivElement>('container');
const button = useTemplateRef<HTMLButtonElement>('button');

/* State */
const isOpen = ref(false);

/* Computed Properties */

/** Initialen aus Vor- und Nachname, z. B. „AL“ für Ada Lovelace. */
const initials = computed(() =>
  `${props.user.firstName.charAt(0)}${props.user.lastName.charAt(0)}`.toUpperCase(),
);

/* Functions */

function close() {
  isOpen.value = false;
}

/**
 * Meldet ab und führt zum Katalog.
 *
 * @remarks
 * Erst navigieren, dann abmelden: `router.push` wartet, bis die neue Seite
 * aktiv ist. Eine geschützte Seite (z. B. `/wishlist`) reagiert so nicht mehr
 * auf die fehlende Sitzung. Anders als in React braucht es dafür keine eigene
 * `/logout`-Route, weil Navigation Guards nur beim Navigieren laufen.
 */
// Basics: Sitzung löschen und den Katalog neu laden. Ohne Store bemerkt der Header die
// Abmeldung sonst nicht, wenn der Katalog schon offen ist (kein Seitenwechsel)
// function handleLogout() {
//   close();
//   clearSession();
//   window.location.assign('/destinations');
// }

// Advanced: über den Pinia-Store
async function handleLogout() {
  close();
  await router.push('/destinations');
  authStore.logoutUser();
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close();
    button.value?.focus();
  }
}

function handlePointerDown(event: PointerEvent) {
  if (!container.value?.contains(event.target as Node)) {
    close();
  }
}

/** Entfernt die Listener am Dokument. */
function removeListeners() {
  document.removeEventListener('keydown', handleKeyDown);
  document.removeEventListener('pointerdown', handlePointerDown);
}

/* Watchers */
// Listener nur, solange das Menü offen ist (React: useEffect mit [isOpen])
watch(isOpen, (open) => {
  if (open) {
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
  } else {
    removeListeners();
  }
});

/* Lifecycle */
onBeforeUnmount(removeListeners);
</script>

<template>
  <div
    ref="container"
    class="relative"
  >
    <button
      ref="button"
      type="button"
      :aria-label="`Konto von ${user.firstName} ${user.lastName}`"
      :aria-expanded="isOpen"
      :aria-controls="menuId"
      class="focus-ring grid size-9 cursor-pointer place-items-center rounded-full bg-teal-soft text-xs font-semibold text-teal-ink"
      @click="isOpen = !isOpen"
    >
      {{ initials }}
    </button>

    <div
      v-if="isOpen"
      :id="menuId"
      class="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white shadow-lg"
    >
      <div class="border-b border-line px-4 py-3">
        <p class="text-sm font-semibold text-ink">
          {{ user.firstName }} {{ user.lastName }}
        </p>
        <p class="truncate text-[12.5px] text-ink-mute">
          {{ user.email }}
        </p>
      </div>

      <ul class="py-1 text-sm">
        <li>
          <RouterLink
            to="/wishlist"
            class="focus-ring block px-4 py-2 text-ink hover:bg-shell"
            @click="close"
          >
            Meine Wishlist
          </RouterLink>
        </li>
        <li>
          <button
            type="button"
            class="focus-ring block w-full cursor-pointer px-4 py-2 text-left text-coral hover:bg-shell"
            @click="handleLogout"
          >
            Abmelden
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
