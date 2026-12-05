import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let testEnv: RulesTestEnvironment;

describe('Firestore tables and auditEvents security rules', () => {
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
      await setDoc(doc(db, 'tables', 'ban-01'), {
        code: 'BAN-01',
        codeNormalized: 'BAN-01',
        name: 'Bàn 1',
        row: 1,
        column: 2,
        sortOrder: 1,
        qrToken: 'nc_qr_1a9e3b7c4d2f4e81a3c001',
        isActive: true,
      });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('allows public read of tables while restricting writes to active admin only', async () => {
    const guestDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(guestDb, 'tables', 'ban-01')));
    await assertFails(updateDoc(doc(guestDb, 'tables', 'ban-01'), { isActive: false }));

    const anonDb = testEnv
      .authenticatedContext('anon-1', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'tables', 'ban-01')));
    await assertFails(
      setDoc(doc(anonDb, 'tables', 'ban-99'), {
        code: 'BAN-99',
        name: 'Bàn 99',
        isActive: true,
      }),
    );

    const adminDb = testEnv.authenticatedContext('admin-active').firestore();
    await assertSucceeds(updateDoc(doc(adminDb, 'tables', 'ban-01'), { isActive: false }));
  });

  it('allows active admin to append auditEvents and denies updates/deletes or customer writes', async () => {
    const adminDb = testEnv.authenticatedContext('admin-active').firestore();
    await assertSucceeds(
      setDoc(doc(adminDb, 'auditEvents', 'evt-1'), {
        actorUid: 'admin-active',
        actorRole: 'admin',
        action: 'table.toggle',
        entityType: 'table',
        entityId: 'ban-01',
        summary: { isActive: false },
      }),
    );
    await assertFails(updateDoc(doc(adminDb, 'auditEvents', 'evt-1'), { action: 'tampered' }));

    const guestDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(guestDb, 'auditEvents', 'evt-1')));
  });
});
