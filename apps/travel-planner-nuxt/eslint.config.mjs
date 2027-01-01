import { createConfigForNuxt } from '@nuxt/eslint-config/flat';

import baseConfig from '../../eslint.config.mjs';

export default createConfigForNuxt({
  features: {
    typescript: true,
  },
  // Ordner mit Nuxt-Struktur: Projekt, App und Layer (Phase 11b)
  // Vorher: ohne Angabe, das entspricht ['.', './app']
  dirs: {
    root: ['.', './app', './layers/ui/app'],
  },
})
  .prepend(...baseConfig)
  .append(
    {
      files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx', '**/*.vue'],
      rules: {
        'vue/multi-word-component-names': 'off',
      },
    },
    {
      ignores: [
        '.nuxt/**',
        '.output/**',
        'node_modules',
        // labs: mitgelieferte Dateien der Aufgaben, teils mit absichtlichen Fehlern (Aufgabe 23)
        'labs/**',
        '**/*.d.ts',
        '**/*.vue.js',
      ],
    },
  );
