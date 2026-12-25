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
 *
 * Ab Phase 11a gibt es den Dialog auch als Seitenpanel (`placement="side"`): rechts
 * angedockt und so hoch wie das Fenster. Kopf und Slot `footer` bleiben stehen, nur der
 * Inhalt dazwischen scrollt. Verhalten und Bedienung sind gleich.
 *
 * Vor Phase 11b: `app/components/Modal.vue`.
 */

/* Imports */
import { onMounted, useId, useTemplateRef, watch } from 'vue';

/* Constants */

/** Klassen des `<dialog>` je Platzierung. */
const DIALOG_CLASSES = {
  center:
    'm-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] rounded-xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50',
  // `open:flex` statt `flex`: Sonst wäre auch der geschlossene Dialog sichtbar.
  // `max-h`/`max-w` heben die Grenzen auf, die Browser für <dialog> vorgeben.
  side: 'm-0 ml-auto h-dvh max-h-dvh w-[min(500px,100vw)] max-w-none flex-col border-0 border-l border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/25 open:flex',
};

/** Scrollbarer Inhalt des Seitenpanels. `relative`: Texte mit `sr-only` sind absolut positioniert
 *  und lägen sonst außerhalb – der Dialog bekäme einen zweiten Scrollbalken. */
const SIDE_CONTENT_CLASS =
  'relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal';

/* Props */
// Vor Phase 11a: nur `open` und `title`
const props = withDefaults(
  defineProps<{
    /** Dialog geöffnet. */
    open: boolean;
    /** Überschrift, zugleich zugänglicher Name des Dialogs. */
    title: string;
    /** Mittig (Standard) oder als Seitenpanel rechts. */
    placement?: 'center' | 'side';
    /** Zeile unter der Überschrift. */
    subtitle?: string;
  }>(),
  { placement: 'center', subtitle: undefined },
);

/* Emits */
const emit = defineEmits<{
  /** Schließen gewünscht (Escape, Schließen-Button, Hintergrund). */
  close: [];
}>();

/* Slots */
const slots = defineSlots<{
  /** Inhalt, z. B. ein Formular. */
  default?: () => unknown;
  /** Bereich unter dem Inhalt, der beim Scrollen stehen bleibt; für das Seitenpanel gedacht. */
  footer?: () => unknown;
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
    <!-- cancel: Liegt der Fokus nicht im Dialog (z. B. weil der geklickte Button verschwunden
         ist), kommt keydown hier nicht an und der Browser schließt den Dialog bei Escape selbst.
         Ohne diese Behandlung bliebe `open` auf `true` stehen. -->
    <dialog
      ref="dialog"
      :aria-labelledby="titleId"
      :class="DIALOG_CLASSES[placement]"
      @keydown="handleKeydown"
      @cancel.prevent="emit('close')"
      @click="handleBackdropClick"
    >
      <div class="flex shrink-0 items-center justify-between border-b border-line px-6 py-5">
        <div>
          <h2
            :id="titleId"
            class="font-display text-3xl"
          >
            {{ title }}
          </h2>
          <p
            v-if="subtitle"
            class="mt-0.5 text-[13.5px] text-ink-soft"
          >
            {{ subtitle }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Dialog schließen"
          class="focus-ring grid size-9 cursor-pointer place-items-center rounded-full text-xl text-ink-mute hover:bg-shell hover:text-ink"
          @click="emit('close')"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <!-- tabindex: Ohne Fokus ließe sich der Bereich nicht mit der Tastatur scrollen -->
      <div
        :class="['px-6 py-6', placement === 'side' && SIDE_CONTENT_CLASS]"
        :tabindex="placement === 'side' ? 0 : undefined"
        :role="placement === 'side' ? 'region' : undefined"
        :aria-labelledby="placement === 'side' ? titleId : undefined"
      >
        <slot v-if="open" />
      </div>

      <div
        v-if="open && slots.footer"
        class="shrink-0"
      >
        <slot name="footer" />
      </div>
    </dialog>
  </Teleport>
</template>
