import { connectAuthEmulator, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { connectStorageEmulator, type FirebaseStorage } from 'firebase/storage';
import type { EnvironmentConfig } from '../config/env.schema';

let emulatorsConnected = false;

export function connectLocalEmulatorsIfEnabled(
  config: EnvironmentConfig,
  services: {
    auth: Auth;
    firestore: Firestore;
    storage: FirebaseStorage;
  },
): void {
  if (config.appEnv === 'production' || !config.useEmulators || emulatorsConnected) {
    return;
  }

  connectAuthEmulator(services.auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(services.firestore, '127.0.0.1', 8080);
  connectStorageEmulator(services.storage, '127.0.0.1', 9199);
  emulatorsConnected = true;
}
