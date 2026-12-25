import { createConfigForNuxt } from '@nuxt/eslint-config/flat';

import baseConfig from '../../eslint.config.mjs';

export default createConfigForNuxt({
  features: {
    typescript: true,
  },
  // Ordner mit Nuxt-Struktur: Projekt, App und Layer (Phase 11b)
  // Vorher: ohne Angabe, das entspricht ['.', './app']
  dirs: {
    // Vorher: nur der Layer ui
    // root: ['.', './app', './layers/ui/app'],
    root: ['.', './app', './layers/auth/app', './layers/ui/app'],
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
        '**/*.d.ts',
        '**/*.vue.js',
      ],
    },
  );
