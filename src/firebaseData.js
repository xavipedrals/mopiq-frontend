import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { app } from './firebaseInit';
import { localStaging } from './localStaging';

const db = getFirestore(app);
const storage = getStorage(app);

if (localStaging) {
  connectFirestoreEmulator(db, '127.0.0.1', 55480);
  connectStorageEmulator(storage, '127.0.0.1', 55419);
}

export { db, storage };
