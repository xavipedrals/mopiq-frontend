import js from '@eslint/js';
import globals from 'globals';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'design-scratch/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
      },
    },
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  // Critical System Boundary: Auth & Tokens (single owner: src/auth/)
  {
    files: ['src/**/*.{js,ts,vue}'],
    ignores: [
      'src/auth/**',
      'src/firebaseInit.js',
      'src/supabaseInit.js',
      'src/**/*.test.{js,ts}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'firebase/auth',
              message:
                'Do not import firebase/auth outside src/auth/. Route through src/auth/session.js (see docs/critical-systems/auth-tokens.md).',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[object.name="supabase"][property.name="auth"]',
          message:
            'Do not call supabase.auth directly outside src/auth/. Use src/auth/session.js (see docs/critical-systems/auth-tokens.md).',
        },
        {
          selector: 'MemberExpression[object.name="auth"][property.name="currentUser"]',
          message:
            'Do not read auth.currentUser directly outside src/auth/. Use src/auth/session.js (see docs/critical-systems/auth-tokens.md).',
        },
        {
          selector: 'Literal[value="getSupabaseTokensV1"]',
          message:
            'Do not invoke getSupabaseTokensV1 outside src/auth/session.js (see docs/critical-systems/auth-tokens.md).',
        },
      ],
    },
  },
  // Critical System Boundary: Payments & Paddle (single owner: src/pricing/)
  {
    files: ['src/**/*.{js,ts,vue}'],
    ignores: ['src/pricing/**', 'src/**/*.test.{js,ts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@paddle/paddle-js',
              message:
                'Do not import @paddle/paddle-js outside src/pricing/. Use src/pricing/paddleClient.js (see docs/critical-systems/payments-entitlements.md).',
            },
          ],
        },
      ],
    },
  },
  // Critical System Boundary: Raw backend is_premium flag (single owner: src/pricing/entitlements.js)
  {
    files: ['src/**/*.{js,ts,vue}'],
    ignores: ['src/pricing/entitlements.js', 'src/**/*.test.{js,ts}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[property.name="is_premium"]',
          message:
            'Do not read raw is_premium outside src/pricing/entitlements.js. Use resolveHasPaidAccess / isProfilePremium (see docs/critical-systems/payments-entitlements.md).',
        },
      ],
    },
  },
);
