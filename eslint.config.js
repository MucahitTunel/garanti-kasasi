const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

/**
 * Mimari sınırlar: app -> features -> shared.
 * Özellikler birbirine yalnızca index.ts üzerinden erişir.
 */
const DEEP_IMPORT = {
  group: ['@/features/*/*'],
  message: "Özelliğin iç dosyasına değil, '@/features/<ad>' dışa aktarımına bağlan.",
};
const NO_APP = { group: ['@/app/*'], message: 'Route dosyaları içe aktarılamaz.' };

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', 'coverage/*', '.expo/*', 'ios/*', 'android/*', '.claude/*'] },
  {
    files: ['scripts/**/*.test.js'],
    languageOptions: { globals: { test: 'readonly', expect: 'readonly' } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-imports': ['error', { patterns: [DEEP_IMPORT, NO_APP] }],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@/features/*', '**/features/**'], message: 'shared, features bilmez.' },
            NO_APP,
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DEEP_IMPORT,
            NO_APP,
            {
              regex: '^(\\.\\./)+(ads|app-lock|purchases|reminders|settings|warranties)(/|$)',
              message: "Başka özelliğe göreli yolla değil '@/features/<ad>' ile bağlan.",
            },
          ],
        },
      ],
    },
  },
]);
