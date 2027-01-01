import { createConfigForNuxt } from '@nuxt/eslint-config/flat';
import perfectionist from 'eslint-plugin-perfectionist';

export default createConfigForNuxt({
  // Ordner mit Nuxt-Struktur: Projekt, App und Layer
  dirs: { root: ['.', './app', './layers/ui/app'] },
}).append(
  {
    files: ['**/*.ts', '**/*.mts', '**/*.vue'],
    plugins: { perfectionist },
    rules: {
      'vue/multi-word-component-names': 'off',
      'perfectionist/sort-named-imports': ['error', { type: 'natural', order: 'asc' }],
    },
  },
  { ignores: ['.nuxt/**', '.output/**', 'node_modules', '**/*.d.ts', 'labs/**', 'server/db/prisma/generated/**'] },
);
