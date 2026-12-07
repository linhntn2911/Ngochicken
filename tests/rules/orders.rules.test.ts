import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, runTransaction, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let testEnv: RulesTestEnvironment;

describe('Firestore orders, statusEvents, and orderIdempotency security rules', () => {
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
      await setDoc(doc(db, 'orders', 'order-a'), {
        orderCode: 'NC-20261205-0001',
        tableId: 'ban-01',
        tableName: 'Bàn 1',
        customerUid: 'anon-a',
        status: 'new',
        items: [
          {
            menuItemId: 'ga-vien',
            name: 'Gà viên truyền thống',
            sizeLabel: null,
            unitPriceVnd: 30000,
            quantity: 1,
            note: '',
            lineTotalVnd: 30000,
          },
        ],
        itemCount: 1,
        totalAmountVnd: 30000,
        idempotencyKey: 'idem-a',
      });
      await setDoc(doc(db, 'orders', 'order-a', 'statusEvents', 'evt-a'), {
        fromStatus: null,
        toStatus: 'new',
        actorUid: 'anon-a',
        actorRole: 'customer',
      });
      await setDoc(doc(db, 'orderIdempotency', 'anon-a_idem-a'), {
        customerUid: 'anon-a',
        idempotencyKey: 'idem-a',
        orderId: 'order-a',
      });
      await setDoc(doc(db, 'orders', 'order-b-tx'), {
        orderCode: 'NC-20261205-TX01',
        tableId: 'ban-01',
        tableName: 'Bàn 1',
        customerUid: 'anon-a',
        status: 'confirmed',
        items: [{ menuItemId: 'ga-vien', name: 'Gà viên', quantity: 1, unitPriceVnd: 30000, lineTotalVnd: 30000, note: '' }],
        itemCount: 1,
        totalAmountVnd: 30000,
        idempotencyKey: 'idem-tx',
      });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('allows owner and active admin to read orders and statusEvents, but denies other customers and unauthenticated users', async () => {
    const ownerDb = testEnv
      .authenticatedContext('anon-a', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();
    const otherDb = testEnv
      .authenticatedContext('anon-b', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();
    const guestDb = testEnv.unauthenticatedContext().firestore();
    const adminDb = testEnv.authenticatedContext('admin-active').firestore();

    await assertSucceeds(getDoc(doc(ownerDb, 'orders', 'order-a')));
    await assertSucceeds(getDoc(doc(ownerDb, 'orders', 'order-a', 'statusEvents', 'evt-a')));
    await assertSucceeds(getDoc(doc(ownerDb, 'orderIdempotency', 'anon-a_idem-a')));
    await assertSucceeds(getDoc(doc(ownerDb, 'orderIdempotency', 'anon-a_nonexistent')));

    await assertSucceeds(getDoc(doc(adminDb, 'orders', 'order-a')));
    await assertSucceeds(getDoc(doc(adminDb, 'orders', 'order-a', 'statusEvents', 'evt-a')));

    await assertFails(getDoc(doc(otherDb, 'orders', 'order-a')));
    await assertFails(getDoc(doc(otherDb, 'orders', 'order-a', 'statusEvents', 'evt-a')));
    await assertFails(getDoc(doc(otherDb, 'orderIdempotency', 'anon-a_idem-a')));

    await assertFails(getDoc(doc(guestDb, 'orders', 'order-a')));
  });

  it('allows signed-in customer to create valid new order, initial statusEvent, and idempotency key, while denying updates/deletes', async () => {
    const ownerDb = testEnv
      .authenticatedContext('anon-b', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();

    await assertSucceeds(
      setDoc(doc(ownerDb, 'orders', 'order-b'), {
        orderCode: 'NC-20261205-0002',
        tableId: 'ban-02',
        tableName: 'Bàn 2',
        customerUid: 'anon-b',
        status: 'new',
        items: [
          {
            menuItemId: 'ga-vien',
            name: 'Gà viên truyền thống',
            sizeLabel: null,
            unitPriceVnd: 30000,
            quantity: 1,
            note: '',
            lineTotalVnd: 30000,
          },
        ],
        itemCount: 1,
        totalAmountVnd: 30000,
        idempotencyKey: 'idem-b',
      }),
    );

    await assertSucceeds(
      setDoc(doc(ownerDb, 'orders', 'order-b', 'statusEvents', 'evt-b'), {
        fromStatus: null,
        toStatus: 'new',
        actorUid: 'anon-b',
        actorRole: 'customer',
      }),
    );

    await assertSucceeds(
      setDoc(doc(ownerDb, 'orderIdempotency', 'anon-b_idem-b'), {
        customerUid: 'anon-b',
        idempotencyKey: 'idem-b',
        orderId: 'order-b',
      }),
    );

    // Reject customer spoofing another uid or invalid status/total
    await assertFails(
      setDoc(doc(ownerDb, 'orders', 'order-spoof'), {
        customerUid: 'anon-a',
        status: 'new',
        items: [{ menuItemId: 'ga-vien' }],
        totalAmountVnd: 30000,
      }),
    );

    // Reject customer updates or deletes
    await assertFails(updateDoc(doc(ownerDb, 'orders', 'order-b'), { totalAmountVnd: 1000 }));
    await assertFails(deleteDoc(doc(ownerDb, 'orders', 'order-b')));
  });

  it('allows active admin valid lifecycle transitions and denies invalid/backward transitions or customer updates', async () => {
    const adminDb = testEnv.authenticatedContext('admin-active').firestore();
    const anonDb = testEnv
      .authenticatedContext('anon-a', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();

    // Customer cannot transition order
    await assertFails(updateDoc(doc(anonDb, 'orders', 'order-a'), { status: 'confirmed' }));

    // Admin cannot skip states (new -> ready) or reject without reason
    await assertFails(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'ready' }));
    await assertFails(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'rejected' }));

    // Admin can advance new -> confirmed -> preparing -> ready -> completed
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'confirmed' }));
    await assertSucceeds(
      setDoc(doc(adminDb, 'orders', 'order-a', 'statusEvents', 'evt-confirm'), {
        fromStatus: 'new',
        toStatus: 'confirmed',
        actorUid: 'admin-active',
        actorRole: 'admin',
      }),
    );
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'preparing' }));
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'ready' }));
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'completed' }));

    // Terminal order cannot transition backward
    await assertFails(updateDoc(doc(adminDb, 'orders', 'order-a'), { status: 'ready' }));

    // Admin can also complete directly after confirming (new -> confirmed -> completed)
    const ownerDb = testEnv
      .authenticatedContext('anon-a', { firebase: { sign_in_provider: 'anonymous' } })
      .firestore();
    await assertSucceeds(
      setDoc(doc(ownerDb, 'orders', 'order-fast'), {
        orderCode: 'NC-20261205-FAST',
        tableId: 'ban-01',
        tableName: 'Bàn 1',
        customerUid: 'anon-a',
        status: 'new',
        items: [{ menuItemId: 'ga-vien', name: 'Gà viên', quantity: 1, unitPriceVnd: 30000, lineTotalVnd: 30000, note: '' }],
        itemCount: 1,
        totalAmountVnd: 30000,
        idempotencyKey: 'idem-fast',
      }),
    );
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-fast'), { status: 'confirmed' }));
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-fast'), { status: 'completed' }));

    // Transaction matching browser transitionOrderStatus with password provider
    const passwordAdminDb = testEnv
      .authenticatedContext('admin-active', { firebase: { sign_in_provider: 'password' } })
      .firestore();
    await assertSucceeds(
      runTransaction(passwordAdminDb, async (tx) => {
        const snap = await tx.get(doc(passwordAdminDb, 'orders', 'order-b-tx'));
        if (!snap.exists()) return;
        tx.update(doc(passwordAdminDb, 'orders', 'order-b-tx'), {
          status: 'completed',
          completedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        tx.set(doc(passwordAdminDb, 'orders', 'order-b-tx', 'statusEvents', 'evt-tx'), {
          fromStatus: 'confirmed',
          toStatus: 'completed',
          actorUid: 'admin-active',
          actorRole: 'admin',
          reason: null,
          createdAt: serverTimestamp(),
        });
        tx.set(doc(passwordAdminDb, 'auditEvents', 'audit-tx'), {
          actorUid: 'admin-active',
          actorRole: 'admin',
          action: 'order.transition',
          entityType: 'order',
          entityId: 'order-b-tx',
          details: { orderCode: 'NC-1', fromStatus: 'confirmed', toStatus: 'completed' },
          createdAt: serverTimestamp(),
        });
      }),
    );

    // Admin adjusting/removing out-of-stock items on an active order
    await assertSucceeds(
      setDoc(doc(ownerDb, 'orders', 'order-adjust'), {
        orderCode: 'NC-20261205-ADJ',
        tableId: 'ban-01',
        tableName: 'Bàn 1',
        customerUid: 'anon-a',
        status: 'new',
        items: [
          { menuItemId: 'ga-vien', name: 'Gà viên', sizeLabel: null, quantity: 1, unitPriceVnd: 30000, lineTotalVnd: 30000, note: '' },
          { menuItemId: 'tra-chanh', name: 'Trà chanh', sizeLabel: 'L', quantity: 1, unitPriceVnd: 15000, lineTotalVnd: 15000, note: '' },
        ],
        itemCount: 2,
        totalAmountVnd: 45000,
        idempotencyKey: 'idem-adj',
      }),
    );
    await assertSucceeds(updateDoc(doc(adminDb, 'orders', 'order-adjust'), { status: 'confirmed' }));
    await assertSucceeds(
      runTransaction(passwordAdminDb, async (tx) => {
        const snap = await tx.get(doc(passwordAdminDb, 'orders', 'order-adjust'));
        if (!snap.exists()) return;
        tx.update(doc(passwordAdminDb, 'orders', 'order-adjust'), {
          items: [
            { menuItemId: 'tra-chanh', name: 'Trà chanh', sizeLabel: 'L', quantity: 1, unitPriceVnd: 15000, lineTotalVnd: 15000, note: '' },
          ],
          itemCount: 1,
          totalAmountVnd: 15000,
          updatedAt: serverTimestamp(),
        });
        tx.set(doc(passwordAdminDb, 'auditEvents', 'audit-adj'), {
          actorUid: 'admin-active',
          actorRole: 'admin',
          action: 'order.admin_adjust_items',
          entityType: 'order',
          entityId: 'order-adjust',
          details: { orderCode: 'NC-20261205-ADJ', fromItemCount: 2, toItemCount: 1, totalAmountVnd: 15000 },
          createdAt: serverTimestamp(),
        });
      }),
    );
  });
});
