import playwright from 'eslint-plugin-playwright';

import baseConfig from '../../eslint.config.mjs';

// Vor Playwright: Regeln für Cypress
// import cypress from 'eslint-plugin-cypress/flat';

const eslintConfig = [
  // cypress.configs['recommended'],
  playwright.configs['flat/recommended'],
  ...baseConfig,
  {
    files: ['**/*.ts', '**/*.js'],
    // Override or add rules here
    // rules: {},
    rules: {
      // Fixtures wie `user: _user` werden nur für ihren Nebeneffekt angefordert (angemeldeter Benutzer)
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
];

export default eslintConfig;
