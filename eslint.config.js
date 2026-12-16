import js from '@eslint/js';
import globals from 'globals';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

const AUTH_RESTRICTED_IMPORTS = [
  {
    name: 'firebase/auth',
    message:
      'Do not import firebase/auth outside src/auth/. Route through src/auth/session.js (see docs/critical-systems/auth-tokens.md).',
  },
];

const PADDLE_RESTRICTED_IMPORTS = [
  {
    name: '@paddle/paddle-js',
    message:
      'Do not import @paddle/paddle-js outside src/pricing/. Use src/pricing/paddleClient.js (see docs/critical-systems/payments-entitlements.md).',
  },
];

const AUTH_RESTRICTED_SYNTAX = [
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
];

const PREMIUM_RESTRICTED_SYNTAX = [
  {
    selector: 'MemberExpression[property.name="is_premium"]',
    message:
      'Do not read raw is_premium outside src/pricing/entitlements.js. Use resolveHasPaidAccess / isProfilePremium (see docs/critical-systems/payments-entitlements.md).',
  },
];

const ONBOARDING_RESTRICTED_SYNTAX = [
  {
    selector: 'Literal[value="mopiq_onboarding_completed"]',
    message:
      'Do not reference mopiq_onboarding_completed outside src/onboarding/. Use src/onboarding/onboardingState.js (see docs/critical-systems/onboarding.md).',
  },
  {
    selector: 'Literal[value="mopiq_onboarding_stats_id"]',
    message:
      'Do not reference mopiq_onboarding_stats_id outside src/onboarding/. Use src/onboarding/onboardingState.js (see docs/critical-systems/onboarding.md).',
  },
  {
    selector: 'MemberExpression[property.name="mopiq_onboarding_completed"]',
    message:
      'Do not read mopiq_onboarding_completed outside src/onboarding/. Use src/onboarding/onboardingState.js (see docs/critical-systems/onboarding.md).',
  },
  {
    selector: 'MemberExpression[property.name="mopiq_onboarding_stats_id"]',
    message:
      'Do not read mopiq_onboarding_stats_id outside src/onboarding/. Use src/onboarding/onboardingState.js (see docs/critical-systems/onboarding.md).',
  },
  {
    selector: 'Property[key.name="mopiq_onboarding_completed"]',
    message:
      'Do not write mopiq_onboarding_completed outside src/onboarding/. Use src/onboarding/onboardingState.js (see docs/critical-systems/onboarding.md).',
  },
  {
    selector: 'Property[key.name="mopiq_onboarding_stats_id"]',
    message:
      'Do not write mopiq_onboarding_stats_id outside src/onboarding/. Use src/onboarding/onboardingState.js (see docs/critical-systems/onboarding.md).',
  },
  {
    selector: 'Literal[value="upsert_onboarding_stats"]',
    message:
      'Do not call upsert_onboarding_stats outside src/onboarding/. Use src/onboarding/onboardingApi.js (see docs/critical-systems/onboarding.md).',
  },
];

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
  // Critical System Boundaries (all domains enforced simultaneously; owner overrides below relax only their own domain)
  {
    files: ['src/**/*.{js,ts,vue}'],
    ignores: ['src/**/*.test.{js,ts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            ...AUTH_RESTRICTED_IMPORTS,
            ...PADDLE_RESTRICTED_IMPORTS,
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        ...AUTH_RESTRICTED_SYNTAX,
        ...PREMIUM_RESTRICTED_SYNTAX,
        ...ONBOARDING_RESTRICTED_SYNTAX,
      ],
    },
  },
  // Single owner: Auth & Tokens (`src/auth/`, `src/firebaseInit.js`, `src/supabaseInit.js`)
  {
    files: ['src/auth/**/*.{js,ts}', 'src/firebaseInit.js', 'src/supabaseInit.js'],
    ignores: ['src/**/*.test.{js,ts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [...PADDLE_RESTRICTED_IMPORTS] },
      ],
      'no-restricted-syntax': [
        'error',
        ...PREMIUM_RESTRICTED_SYNTAX,
        ...ONBOARDING_RESTRICTED_SYNTAX,
      ],
    },
  },
  // Single owner: Payments & Paddle (`src/pricing/`)
  {
    files: ['src/pricing/**/*.{js,ts}'],
    ignores: ['src/pricing/entitlements.js', 'src/**/*.test.{js,ts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [...AUTH_RESTRICTED_IMPORTS] },
      ],
    },
  },
  // Single owner: Raw backend `is_premium` flag (`src/pricing/entitlements.js`)
  {
    files: ['src/pricing/entitlements.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [...AUTH_RESTRICTED_IMPORTS] },
      ],
      'no-restricted-syntax': [
        'error',
        ...AUTH_RESTRICTED_SYNTAX,
        ...ONBOARDING_RESTRICTED_SYNTAX,
      ],
    },
  },
  // Single owner: Onboarding state, metadata keys, and backend completion (`src/onboarding/`)
  {
    files: ['src/onboarding/**/*.{js,ts}'],
    ignores: ['src/**/*.test.{js,ts}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...AUTH_RESTRICTED_SYNTAX,
        ...PREMIUM_RESTRICTED_SYNTAX,
      ],
    },
  },
);
