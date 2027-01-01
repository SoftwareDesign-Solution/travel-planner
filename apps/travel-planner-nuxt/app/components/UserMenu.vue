<script setup lang="ts">
/**
 * UserMenu – Avatar mit Aufklappmenü für angemeldete Benutzer (Name, Wishlist, Abmelden).
 *
 * @remarks
 * Disclosure-Muster: Der Avatar-Button steuert über `aria-expanded` eine Liste
 * mit Links. Schließt bei Escape (Fokus zurück auf den Button), bei Klick
 * außerhalb und nach Auswahl eines Eintrags. „Abmelden“ verlässt zuerst die
 * aktuelle Seite und löscht danach die Sitzung über `clear()` aus
 * `useUserSession` (nuxt-auth-utils).
 *
 * Nuxt: Kopie aus travel-planner-vue; statt Auth-Store `useUserSession`,
 * statt `router.push` `navigateTo`, `NuxtLink` statt `RouterLink`.
 *
 * @workshop nuxt
 * @exercise nuxt/15.2 Benutzerbezogene Navigation und Abmeldung erstellen\Abmelden
 */

/* Imports */
import type { User } from '#auth-utils';

/* Props */
const props = defineProps<{
  /** Angemeldeter Benutzer. */
  user: User;
}>();

/* Composables */
const { clear: clearSession } = useUserSession();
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
 * Erst navigieren, dann abmelden: `navigateTo` wartet, bis die neue Seite
 * aktiv ist. Eine geschützte Seite (z. B. `/wishlist`) reagiert so nicht mehr
 * auf die fehlende Sitzung. `clear()` löscht das Cookie über die eingebaute
 * Route von nuxt-auth-utils (`DELETE /api/_auth/session`).
 */
async function handleLogout() {
  close();
  await navigateTo('/destinations');
  await clearSession();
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
          <NuxtLink
            to="/wishlist"
            class="focus-ring block px-4 py-2 text-ink hover:bg-shell"
            @click="close"
          >
            Meine Wishlist
          </NuxtLink>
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
