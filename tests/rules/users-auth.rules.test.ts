import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let testEnv: RulesTestEnvironment;

describe('Firestore users/{uid} security rules', () => {
  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'demo-ngochicken-rules',
      firestore: {
        rules: readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8'),
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'users', 'admin-active'), {
        displayName: 'Chủ quán',
        email: 'admin@ngochicken.local',
        role: 'admin',
        isActive: true,
      });
      await setDoc(doc(db, 'users', 'admin-disabled'), {
        displayName: 'Khóa',
        email: 'disabled@ngochicken.local',
        role: 'admin',
        isActive: false,
      });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('allows non-anonymous signed-in user to read only their own users/{uid} document', async () => {
    const adminDb = testEnv.authenticatedContext('admin-active').firestore();
    await assertSucceeds(getDoc(doc(adminDb, 'users', 'admin-active')));
    await assertFails(getDoc(doc(adminDb, 'users', 'admin-disabled')));
  });

  it('denies unauthenticated and anonymous customer sessions from reading users/{uid}', async () => {
    const guestDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(guestDb, 'users', 'admin-active')));

    const anonDb = testEnv
      .authenticatedContext('anon-customer', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();
    await assertFails(getDoc(doc(anonDb, 'users', 'admin-active')));
  });

  it('denies client create, update (self role/isActive escalation), and delete on users/{uid}', async () => {
    const adminDb = testEnv.authenticatedContext('admin-active').firestore();
    await assertFails(
      updateDoc(doc(adminDb, 'users', 'admin-active'), { role: 'superadmin', isActive: false }),
    );
    await assertFails(deleteDoc(doc(adminDb, 'users', 'admin-active')));

    const disabledDb = testEnv.authenticatedContext('admin-disabled').firestore();
    await assertFails(updateDoc(doc(disabledDb, 'users', 'admin-disabled'), { isActive: true }));
    await assertFails(
      setDoc(doc(disabledDb, 'users', 'new-fake-admin'), {
        displayName: 'Fake',
        email: 'fake@ngochicken.local',
        role: 'admin',
        isActive: true,
      }),
    );
  });
});
