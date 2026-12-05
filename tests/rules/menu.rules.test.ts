import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let testEnv: RulesTestEnvironment;

describe('Firestore categories and menuItems security rules', () => {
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
      await setDoc(doc(db, 'categories', 'cat-active'), {
        name: 'Gà rán',
        sortOrder: 1,
        isActive: true,
      });
      await setDoc(doc(db, 'categories', 'cat-hidden'), {
        name: 'Nháp',
        sortOrder: 2,
        isActive: false,
      });
      await setDoc(doc(db, 'menuItems', 'item-visible'), {
        categoryId: 'cat-active',
        name: 'Gà viên truyền thống',
        priceVnd: 30000,
        sortOrder: 1,
        isVisible: true,
        isAvailable: true,
      });
      await setDoc(doc(db, 'menuItems', 'item-hidden'), {
        categoryId: 'cat-active',
        name: 'Món ẩn',
        priceVnd: 30000,
        sortOrder: 2,
        isVisible: false,
        isAvailable: true,
      });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('allows public read only for active categories and visible items while restricting writes to active admin', async () => {
    const guestDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(guestDb, 'categories', 'cat-active')));
    await assertFails(getDoc(doc(guestDb, 'categories', 'cat-hidden')));
    await assertSucceeds(getDoc(doc(guestDb, 'menuItems', 'item-visible')));
    await assertFails(getDoc(doc(guestDb, 'menuItems', 'item-hidden')));
    await assertFails(
      setDoc(doc(guestDb, 'menuItems', 'fake'), {
        categoryId: 'cat-active',
        name: 'Hack',
        priceVnd: 1,
        sortOrder: 1,
        isVisible: true,
        isAvailable: true,
      }),
    );

    const adminDb = testEnv.authenticatedContext('admin-active').firestore();
    await assertSucceeds(getDoc(doc(adminDb, 'categories', 'cat-hidden')));
    await assertSucceeds(getDoc(doc(adminDb, 'menuItems', 'item-hidden')));
  });
});
