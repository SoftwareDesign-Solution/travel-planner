<script setup lang="ts">
/**
 * Modal – barrierefreier Dialog auf Basis des nativen `<dialog>`-Elements.
 *
 * @remarks
 * `showModal()` übernimmt, was ein eigener Dialog sonst mühsam nachbauen muss:
 * Fokus bleibt im Dialog, Escape schließt, der Hintergrund ist für Tastatur und
 * Screenreader gesperrt, das Element liegt im Top Layer über allem. Geschlossen
 * wird über das Ereignis `close` (Escape, Schließen-Button, Klick auf den
 * Hintergrund); die Eltern-Komponente setzt dann `open` auf `false`. Escape
 * behandelt die Komponente selbst, damit `close` genau einmal gemeldet wird
 * (wie in React). Der Inhalt wird nur bei geöffnetem Dialog gerendert, damit
 * Formulare jedes Mal leer starten.
 *
 * Advanced: Der Dialog wird per `<Teleport to="body">` direkt in `document.body`
 * gerendert (React: `createPortal`; Basics-Variante ohne Teleport auskommentiert,
 * siehe Template).
 */

/* Imports */
import { onMounted, useId, useTemplateRef, watch } from 'vue';

/* Props */
const props = defineProps<{
  /** Dialog geöffnet. */
  open: boolean;
  /** Überschrift, zugleich zugänglicher Name des Dialogs. */
  title: string;
}>();

/* Emits */
const emit = defineEmits<{
  /** Schließen gewünscht (Escape, Schließen-Button, Hintergrund). */
  close: [];
}>();

/* Slots */
defineSlots<{
  /** Inhalt, z. B. ein Formular. */
  default?: () => unknown;
}>();

/* Composables */
const dialogRef = useTemplateRef<HTMLDialogElement>('dialog');
const titleId = useId();

/* Methods */

/** Den nativen Dialog mit `open` abgleichen. */
function syncDialog() {
  const dialog = dialogRef.value;
  if (!dialog) return;

  if (props.open && !dialog.open) dialog.showModal();
  if (!props.open && dialog.open) dialog.close();
}

/** Escape selbst behandeln: natives Schließen verhindern und genau einmal melden. */
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  }
}

/** Klick auf den abgedunkelten Hintergrund trifft das `<dialog>` selbst. */
function handleBackdropClick(event: MouseEvent) {
  if (event.target === event.currentTarget) emit('close');
}

/* Watchers */

// Nach dem Rendern abgleichen, damit das <dialog> schon im DOM steht
watch(() => props.open, syncDialog, { flush: 'post' });

/* Lifecycle Hooks */
onMounted(syncDialog);
</script>

<template>
  <!-- Basics: Dialog dort rendern, wo die Komponente steht. Funktioniert, weil
       showModal() den Dialog ohnehin in den Top Layer über alle Inhalte legt.
       Dafür das <Teleport> unten weglassen. -->

  <!-- Advanced: per Teleport direkt in <body> rendern. Der Dialog hängt so nicht
       mehr im DOM des Headers (CSS wie overflow, transform oder z-index der Eltern
       wirkt nicht); Props, Emits und provide/inject laufen weiter über den
       Komponentenbaum. Anders als bei React-Portalen laufen DOM-Ereignisse aber
       nicht mehr durch die Eltern im Komponentenbaum. -->
  <Teleport to="body">
    <dialog
      ref="dialog"
      :aria-labelledby="titleId"
      class="m-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] rounded-xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50"
      @keydown="handleKeydown"
      @click="handleBackdropClick"
    >
      <div class="flex items-center justify-between border-b border-line px-6 py-5">
        <h2
          :id="titleId"
          class="font-display text-3xl"
        >
          {{ title }}
        </h2>
        <button
          type="button"
          aria-label="Dialog schließen"
          class="focus-ring grid size-9 cursor-pointer place-items-center rounded-full text-xl text-ink-mute hover:bg-shell hover:text-ink"
          @click="emit('close')"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div class="px-6 py-6">
        <slot v-if="open" />
      </div>
    </dialog>
  </Teleport>
</template>
