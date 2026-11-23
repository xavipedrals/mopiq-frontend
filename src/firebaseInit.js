import { initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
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

const app = initializeApp(localStaging?.firebase ?? firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);
const functions = getFunctions(app, 'us-central1');

if (localStaging) {
  connectAuthEmulator(auth, 'http://127.0.0.1:55499');
  connectFirestoreEmulator(db, '127.0.0.1', 55480);
  connectStorageEmulator(storage, '127.0.0.1', 55419);
  connectFunctionsEmulator(functions, '127.0.0.1', 55401);
}

export { app, db, storage, auth, functions };
