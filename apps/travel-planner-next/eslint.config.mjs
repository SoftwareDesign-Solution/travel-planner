import nx from '@nx/eslint-plugin';
import nextVitals from 'eslint-config-next/core-web-vitals';

import baseConfig from '../../eslint.config.mjs';

const eslintConfig = [
  ...nextVitals,
  ...nx.configs['flat/react-typescript'],
  ...baseConfig,
  {
    // labs: mitgelieferte Dateien der Aufgaben, teils mit absichtlichen Fehlern (Aufgabe 22)
    // Vorher: ignores: ['.next/**/*', '**/out-tsc'],
    ignores: ['.next/**/*', '**/out-tsc', 'labs/**'],
  },
];

export default eslintConfig;
