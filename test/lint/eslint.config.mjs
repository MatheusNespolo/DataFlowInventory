// ESLint do projeto. Rodar: cd test/lint && npm ci && npm run lint
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['**/node_modules/**', 'frontend/vendor/**', '**/playwright-report/**', '**/test-results/**'] },
  js.configs.recommended,
  // Scripts Node em CommonJS
  { files: ['server/**/*.js', 'simulator/**/*.js', 'test/**/*.js'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  // Front-end: módulos ES; o app.js é um script clássico
  { files: ['frontend/**/*.js'], languageOptions: { sourceType: 'module', globals: { ...globals.browser, io: 'readonly' } } },
  { files: ['frontend/js/app.js'], languageOptions: { sourceType: 'script' } },
  // Testes: Node, com trechos que o Playwright executa dentro da página
  { files: ['test/**/*.mjs'], languageOptions: { sourceType: 'module', globals: { ...globals.node, ...globals.browser } } },
];
