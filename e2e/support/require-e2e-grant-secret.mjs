import { existsSync, readFileSync } from 'node:fs';

const DEFAULT_SUPPORT_ENV_PATH =
  '/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/mopiq_support_tools/.env';

function hasE2eGrantSecret() {
  if (process.env.E2E_GRANT_TEST_PREMIUM_SECRET?.trim()) {
    return true;
  }
  const secretFile = process.env.E2E_GRANT_TEST_PREMIUM_SECRET_FILE?.trim();
  if (secretFile && existsSync(secretFile) && readFileSync(secretFile, 'utf8').trim()) {
    return true;
  }
  const envPath = process.env.MOPIQ_SUPPORT_ENV_PATH || DEFAULT_SUPPORT_ENV_PATH;
  if (existsSync(envPath)) {
    for (const raw of readFileSync(envPath, 'utf8').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;
      const idx = line.indexOf('=');
      if (line.slice(0, idx).trim() === 'E2E_GRANT_TEST_PREMIUM_SECRET') {
        const val = line
          .slice(idx + 1)
          .trim()
          .replace(/^['"]|['"]$/g, '')
          .trim();
        if (val) return true;
      }
    }
  }
  return false;
}

if (!hasE2eGrantSecret()) {
  console.error(
    'error: Missing E2E_GRANT_TEST_PREMIUM_SECRET or E2E_GRANT_TEST_PREMIUM_SECRET_FILE (required to create disposable Premium test users via e2e_grant_test_premium_v1)',
  );
  process.exit(1);
}
