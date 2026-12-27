<script setup lang="ts">
/**
 * Checkbox – Kontrollkästchen mit Beschriftung, z. B. „Angemeldet bleiben“.
 *
 * @remarks
 * Alle übrigen Attribute gehen an das `<input>` (`inheritAttrs: false`), daher
 * direkt mit `v-bind="register('remember')"` aus Vue Hook Form nutzbar. Die
 * Beschriftung kommt über den Standard-Slot und darf Links enthalten.
 *
 * Vor Phase 11b: `app/components/Checkbox.vue`.
 */

defineOptions({ inheritAttrs: false });

/* Slots */
defineSlots<{
  /** Beschriftung neben dem Kästchen. */
  default: () => unknown;
}>();
</script>

<template>
  <label class="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft">
    <input
      type="checkbox"
      class="focus-ring mt-0.5 size-4 shrink-0 accent-teal"
      v-bind="$attrs"
    >
    <span><slot /></span>
  </label>
</template>
