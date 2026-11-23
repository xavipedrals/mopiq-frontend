// Explicit local development only. A missing staging key must never fall back
// to a production backend. All ports are forwarded over the staging SSH tunnel.
export function readLocalStaging(env = import.meta.env ?? {}, hostname = globalThis.location?.hostname) {
  if (!env.VITE_MOPIQ_STAGING && env.MODE !== 'staging') return null;
  if (env.VITE_MOPIQ_STAGING !== 'local' || env.DEV !== true || env.MODE !== 'staging') {
    throw new Error('Local staging requires the staging development mode.');
  }
  if (!['127.0.0.1', 'localhost'].includes(hostname)) {
    throw new Error('Local staging must run on localhost through the SSH tunnel.');
  }
  if (env.VITE_SENTRY_DSN || (env.VITE_PADDLE_ENV && env.VITE_PADDLE_ENV !== 'sandbox')
      || (env.VITE_PADDLE_CLIENT_TOKEN && !env.VITE_PADDLE_CLIENT_TOKEN.startsWith('test_'))) {
    throw new Error('Local staging requires analytics off and sandbox billing settings.');
  }
  const anonKey = env.VITE_STAGING_SUPABASE_ANON_KEY;
  try {
    const payload = JSON.parse(atob(anonKey.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.role !== 'anon') throw new Error('Expected public anon key');
  } catch {
    throw new Error('Set the staging public anon key; server keys are not accepted.');
  }
  return {
    supabaseUrl: 'http://127.0.0.1:55421',
    anonKey,
    storageKey: 'mopiq-staging-supabase-auth',
    firebase: {
      apiKey: 'demo-mopiq-staging-api-key',
      authDomain: 'demo-mopiq-staging.firebaseapp.com',
      projectId: 'demo-mopiq-staging',
      storageBucket: 'demo-mopiq-staging.appspot.com',
      appId: 'demo-mopiq-staging-web',
    },
  };
}

export const localStaging = readLocalStaging();
