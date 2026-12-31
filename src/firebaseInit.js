import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  connectAuthEmulator,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import {
  DEFAULT_SUPABASE_AUTH_STORAGE_KEY,
  selectFirebaseAuthPersistence,
} from './auth/authPersistence';
import { localStaging } from './localStaging';

const firebaseConfig = {
  apiKey: "AIzaSyDOZJJ4okDK--j4iZHzx750S6rCt8BQ0mc",
  authDomain: "anki-e894e.firebaseapp.com",
  projectId: "anki-e894e",
  storageBucket: "anki-e894e.appspot.com",
  messagingSenderId: "995730459038",
  appId: "1:995730459038:web:8e52f6512435b7e6056e8f",
  measurementId: "G-HKWN8CG2E8"
};

const activeFirebaseConfig = localStaging?.firebase ?? firebaseConfig;
const app = initializeApp(activeFirebaseConfig);

function initFirebaseAuth(firebaseApp, config) {
  const persistence = selectFirebaseAuthPersistence({
    localPersistence: browserLocalPersistence,
    sessionPersistence: browserSessionPersistence,
    indexedDBPersistence: indexedDBLocalPersistence,
    apiKey: config.apiKey,
    appName: firebaseApp.name,
    supabaseStorageKey: localStaging?.storageKey ?? DEFAULT_SUPABASE_AUTH_STORAGE_KEY,
  });
  try {
    return initializeAuth(firebaseApp, {
      popupRedirectResolver: browserPopupRedirectResolver,
      persistence,
    });
  } catch (error) {
    if (error?.code === 'auth/already-initialized') {
      return getAuth(firebaseApp);
    }
    throw error;
  }
}

const auth = initFirebaseAuth(app, activeFirebaseConfig);
const functions = getFunctions(app, 'us-central1');

if (localStaging) {
  connectAuthEmulator(auth, 'http://127.0.0.1:55499');
  connectFunctionsEmulator(functions, 'http://127.0.0.1', 55401);
}

export { app, auth, functions };
