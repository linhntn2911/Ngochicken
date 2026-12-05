import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getEnvironmentConfig } from '../config/env';
import { connectLocalEmulatorsIfEnabled } from './emulator';

export interface FirebaseClients {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  storage: FirebaseStorage;
}

let cachedClients: FirebaseClients | null = null;

export function getFirebaseClients(): FirebaseClients {
  if (cachedClients) {
    return cachedClients;
  }

  const config = getEnvironmentConfig();
  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          apiKey: config.firebaseApiKey,
          authDomain: config.firebaseAuthDomain,
          projectId: config.firebaseProjectId,
          storageBucket: config.firebaseStorageBucket,
          messagingSenderId: config.firebaseMessagingSenderId,
          appId: config.firebaseAppId,
        });

  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const storage = getStorage(app);

  connectLocalEmulatorsIfEnabled(config, { auth, firestore, storage });

  cachedClients = { app, auth, firestore, storage };
  return cachedClients;
}
